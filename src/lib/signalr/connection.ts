import * as signalR from '@microsoft/signalr'

let connection: signalR.HubConnection | null = null

export const getSignalRConnection = (token: string) => {
  if (connection) return connection

  connection = new signalR.HubConnectionBuilder()
    .withUrl(`${import.meta.env.VITE_API_URL}/hubs/user`, {
      accessTokenFactory: () => token,
    })
    .withAutomaticReconnect()
    .configureLogging(signalR.LogLevel.Information)
    .build()

  return connection
}
