import { reportErrors } from '@shadestack/client'

/*
 * The visitors' browser errors to SHADE's error log (decision 0018), each naming this build's release (plan ER1): the
 * account API's address and the release are in the page's head (layouts/Base.astro). Only in a built site: the
 * development server's errors are the developer's to see.
 */
const content = (name: string) => document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`)?.content ?? ''
const accountUrl = content('shade-account-api')
const release = content('shade-release')
if (accountUrl) reportErrors({ accountUrl, enabled: import.meta.env.PROD, ...(release ? { release } : {}) })
