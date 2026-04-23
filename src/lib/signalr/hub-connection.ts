import * as signalR from '@microsoft/signalr'
import { eztripApiUrl } from '@/services/eztrip-api'

let connection: signalR.HubConnection | null = null

const createHubConnection = (accessToken: string) => {
  return new signalR.HubConnectionBuilder()
    .withUrl(`${eztripApiUrl}/hubs/user`, {
      accessTokenFactory: () => accessToken,
    })
    .withAutomaticReconnect(Array.from({ length: 60 }, _ => 2000))
    .configureLogging(signalR.LogLevel.Information)
    .build()
}

export const startHubConnection = async (accessToken: string) => {
  if (!connection) {
    connection = createHubConnection(accessToken)
  }

  if (connection.state === signalR.HubConnectionState.Disconnected) {
    await connection.start()
  }

  return connection
}

export const stopHubConnection = async () => {
  if (!connection) {
    return
  }

  if (connection.state === signalR.HubConnectionState.Connected) {
    await connection.stop()
    connection = null
  }
}
