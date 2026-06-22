"use client";

import { all } from "redux-saga/effects";
import contentSaga from "./content/saga";
import queueSaga from "./queue/saga";

const rootSaga = function* () {
  yield all([contentSaga(), queueSaga()]);
};

export default rootSaga;
