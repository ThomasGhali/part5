const Notification = ({ notification }) => {
  const { message, isError } = notification
  const type = isError ? 'error' : 'success'

  return <div className={`notification ${type}`}>{message}</div>
}

export default Notification