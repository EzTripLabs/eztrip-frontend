import axios from 'axios'
import { eztripApi } from '../eztrip-api'

export type UploadService = (file: File) => Promise<{ key: string }>

export const uploadService: UploadService = async file => {
  const { uploadUrl, key } = await getPresignedUrl({
    contentType: file.type,
    fileSize: file.size,
  })

  await uploadToS3(uploadUrl, file)

  return { key }
}

type PresignedResponse = {
  uploadUrl: string
  key: string
}

type GetPresignedUrlService = (params: { contentType: string; fileSize: number }) => Promise<PresignedResponse>

const getPresignedUrl: GetPresignedUrlService = async params => {
  const { data } = await eztripApi.get('/uploads/presigned-url', { params })

  return data
}

const uploadToS3 = async (uploadUrl: string, file: File) => {
  await axios.put(uploadUrl, file, { headers: { 'Content-Type': file.type } })
}
