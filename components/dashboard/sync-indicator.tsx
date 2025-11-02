"use client"

import { useAutoSync } from "@/lib/sync/use-sync"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Cloud, CloudOff, RefreshCw } from "lucide-react"

export function SyncIndicator() {
  const { syncStatus, lastSyncText, syncData } = useAutoSync()

  const getStatusColor = () => {
    switch (syncStatus) {
      case "syncing":
        return "bg-blue-500/20 border-blue-500/50 text-blue-400"
      case "error":
        return "bg-destructive/20 border-destructive/50 text-destructive"
      default:
        return "bg-green-500/20 border-green-500/50 text-green-400"
    }
  }

  const getIcon = () => {
    switch (syncStatus) {
      case "syncing":
        return <Cloud className="w-3 h-3 animate-spin" />
      case "error":
        return <CloudOff className="w-3 h-3" />
      default:
        return <Cloud className="w-3 h-3" />
    }
  }

  const getStatusText = () => {
    switch (syncStatus) {
      case "syncing":
        return "Syncing..."
      case "error":
        return "Sync failed"
      default:
        return `Last sync: ${lastSyncText}`
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Badge variant="outline" className={`gap-1 ${getStatusColor()}`}>
        {getIcon()}
        <span className="text-xs">{getStatusText()}</span>
      </Badge>
      <Button
        size="icon"
        variant="ghost"
        onClick={syncData}
        disabled={syncStatus === "syncing"}
        className="h-7 w-7"
      >
        <RefreshCw className={`w-3 h-3 ${syncStatus === "syncing" ? "animate-spin" : ""}`} />
      </Button>
    </div>
  )
}
