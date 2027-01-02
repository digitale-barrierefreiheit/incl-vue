/**
 * What the header of an app says about the app and about the people who work with it.
 *
 * @module
 */
import type { PictureVersions } from '../shared/picture.ts'

/**
 * Place in which people work and which they could mix up with others, such as an organisation, a client or a project.
 */
export interface AppTenant {
  /** Its name. */
  name: string
  /**
   * What the app calls such a place, in the word that people know.
   *
   * @default 'Organisation'
   */
  label?: string
  /** Page on which people change to another one. Whoever has only one needs none. */
  changeTo?: string
}

/**
 * Account with which people are signed in.
 */
export interface AppAccount {
  /** Name of the person. */
  name: string
  /** Page about the account. */
  to: string
  /** Address to which a form is sent that signs people out, exactly as the browser needs it. */
  signOutAction: string
}

/**
 * Everything that an app says about itself and about the people who work with it.
 */
export interface AppIdentity {
  /** Name of the app, such as „Prüfbuch“. One word with about ten letters has room on every phone. */
  name: string
  /** Page to which the name leads: the overview of the app, or that of the organisation in which people work. */
  to: string
  /** Addresses of the signet before the name, for light and for dark surfaces. */
  logo: PictureVersions
  /** Organisation in which people work now. It is missing on pages that belong to none. */
  tenant?: AppTenant
  /** Account with which people are signed in. It is missing as long as they are not. */
  account?: AppAccount
  /**
   * Whether this is a place to try everything out, where nothing can happen. A badge behind the name says so.
   *
   * @default false
   */
  testEnvironment?: boolean
}
