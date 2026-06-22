"use client"

import { takeEvery } from "redux-saga/effects"
import { getList } from "@/utils/redux/defaultSagaRoutine"
import API from "./api"
import { CONTENT_FETCH_ACTION } from "./key"
import type { Content } from "@/types/content.types"

const contentSaga = function* () {
  yield takeEvery(CONTENT_FETCH_ACTION, getList<void, Content[]>(CONTENT_FETCH_ACTION, API.fetchContent))
}

export default contentSaga
