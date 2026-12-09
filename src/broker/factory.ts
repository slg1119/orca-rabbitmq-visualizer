import type { Config } from '../model'
import type { Profile } from '../profiles'
import type { FetchLike } from '../sqs/client'
import { CredentialError, createCredentialProvider, type AwsEnv, type CredentialSource } from '../sqs/credentials'
import { sqsProvider } from '../sqs/provider'
import type { BrokerProvider } from './provider'
import { rabbitProvider } from './rabbit'

export type ProviderDeps = { awsEnv: AwsEnv; fetch?: FetchLike }
type AwsSecret = { secretAccessKey: string; sessionToken?: string }

export function credentialSource(profile: Profile, aws: AwsSecret | null): CredentialSource {
  const sqs = profile.sqs
  if (!sqs) throw new CredentialError('invalid_config', profile.name, 'Missing SQS profile settings.')
  if (sqs.auth === 'profile' && sqs.awsProfile) return { kind: 'profile', profile: sqs.awsProfile }
  if (sqs.auth !== 'keys' || !sqs.accessKeyId) {
    throw new CredentialError('invalid_config', profile.name, 'Missing SQS authentication settings.')
  }
  if (!aws?.secretAccessKey) {
    throw new CredentialError('not_found', profile.name, `No secret access key saved for ${profile.name}`)
  }
  return { kind: 'keys', accessKeyId: sqs.accessKeyId, ...aws }
}

export function createProvider(profile: Profile | null, config: Config, secrets: { password: string; aws: AwsSecret | null }, deps: ProviderDeps): BrokerProvider {
  if (profile?.kind !== 'sqs') return rabbitProvider(config, secrets.password)

  const credentials = createCredentialProvider(credentialSource(profile, secrets.aws), deps.awsEnv)
  const sqs = profile.sqs!
  return sqsProvider({ ...sqs, cloudwatchRates: sqs.cloudwatchRates ?? false }, credentials,
    { fetch: deps.fetch, now: deps.awsEnv.now })
}
