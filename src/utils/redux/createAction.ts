const createStateAction = (type: string) => ({
  pendingAction: (payload?: unknown) => ({ type: `${type}/pending`, payload }),
  successAction: <T = unknown>(payload?: T) => ({ type: `${type}/fulfilled`, payload }),
  failureAction: (payload?: unknown) => ({ type: `${type}/rejected`, payload }),
})

export default createStateAction
