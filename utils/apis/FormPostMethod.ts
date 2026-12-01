import axios from 'axios'
import type { ContactSubmission } from '../models/FormModel'

export const formPost = (data: ContactSubmission) => {
  return axios.post('/api/contact', data).then((response) => response.data)
}
