import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from './index'

/** App-wide typed `useDispatch`. */
export const useAppDispatch = useDispatch.withTypes<AppDispatch>()

/** App-wide typed `useSelector`. */
export const useAppSelector = useSelector.withTypes<RootState>()
