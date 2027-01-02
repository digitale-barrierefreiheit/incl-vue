/**
 * Keeps people from pages of an organisation that does not exist.
 *
 * @module
 */
import { findOrganisation } from '../organisations/organisations.ts'

export default defineNuxtRouteMiddleware(({ params }) => {
  if ('organisation' in params && !findOrganisation(params.organisation))
    return abortNavigation(createError({ status: 404, fatal: true }))
})
