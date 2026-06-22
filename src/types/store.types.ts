export interface IAsyncStateError {
  message: string
  statusCode: number
}

export interface IAsyncState {
  isLoading: boolean
  isSuccess: boolean
  isFailure: boolean
  error?: IAsyncStateError
}
