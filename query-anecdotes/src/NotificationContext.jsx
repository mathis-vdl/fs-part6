import { createContext, useRef, useState } from 'react'

const NotificationContext = createContext()

export default NotificationContext

export const NotificationContextProvider = (props) => {
    const [message, setMessage] = useState('')
    const timeoutRef = useRef(null)

    const notify = (text) => {
        clearTimeout(timeoutRef.current)
        setMessage(text)
        timeoutRef.current = setTimeout(() => setMessage(''), 5000)
    }

    return (
        <NotificationContext.Provider value={{ message, notify }}>
            {props.children}
        </NotificationContext.Provider>
    )
}