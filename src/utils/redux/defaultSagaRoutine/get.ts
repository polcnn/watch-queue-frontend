import { put, call } from "redux-saga/effects"
import type { SagaIterator } from "redux-saga"
import createStateAction from "@/utils/redux/createAction"

export const getList = <P, R>(appAction: string, api: (payload: P) => Promise<R>) => {
  return function* ({ payload }: { type: string; payload: P }): SagaIterator {
    const { pendingAction, successAction, failureAction } = createStateAction(appAction)

    try {
      yield put(pendingAction())
      const response: R = yield call(api, payload)
      yield put(successAction<R>(response))
    } catch (error: unknown) {
      yield put(failureAction(error))
    }
  }
}
