import { useContext } from 'react'
import NotificationContext from '../NotificationContext'

export const useNotify = () => useContext(NotificationContext).notify

export const useNotificationMessage = () => useContext(NotificationContext).message