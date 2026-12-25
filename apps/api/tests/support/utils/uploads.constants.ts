export const CREATE_UPLOAD = `mutation ($input: UploadInput!) {
  createUpload(input: $input) { id url }
}`

export const FINISH_UPLOAD = `mutation ($id: ID!) {
  finishUpload(id: $id) { id url }
}`
