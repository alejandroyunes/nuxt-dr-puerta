export interface FormModel {
  name: string
  phone?: string
  preferredTime?: string
  preferredDate?: string
  email?: string
  message?: string 
}

export interface ContactSubmission extends FormModel {
  turnstileToken: string
}
