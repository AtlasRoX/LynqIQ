"use client"

import { useState } from "react"
import { generateBusinessQA } from "@/lib/ai/pro-coach"
import { useProSettings } from "@/lib/storage/pro-storage"
import { MessageCircle, Send, Loader2 } from "lucide-react"

interface Props {
  businessContext: string
}

export function BusinessQA({ businessContext }: Props) {
  const { settings } = useProSettings()
  const [question, setQuestion] = useState("")
  const [loading, setLoading] = useState(false)
  const [answer, setAnswer] = useState("")
  const [history, setHistory] = useState<Array<{ question: string; answer: string }>>([])

  const handleAsk = async () => {
    if (!question.trim()) return

    setLoading(true)
    try {
      const response = await generateBusinessQA(question, businessContext)
      setAnswer(response)
      setHistory([...history, { question, answer: response }])
      setQuestion("")
    } catch (error) {
      console.error("[v0] Error:", error)
      setAnswer("Unable to process your question. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="glass p-6 rounded-lg space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <MessageCircle className="w-5 h-5 text-primary" />
        <h3 className="font-semibold text-foreground">Business Q&A with Coach</h3>
      </div>



      {!process.env.NEXT_PUBLIC_GEMINI_API_KEY && (
        <div className="p-4 rounded-lg bg-accent/10 border border-accent/30 text-sm text-accent">
          The AI-powered Q&A is currently disabled. Please contact support to enable it.
        </div>
      )}

      <div className="space-y-3 max-h-96 overflow-y-auto">
        {history.map((item, idx) => (
          <div key={idx} className="space-y-2">
            <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
              <p className="text-sm text-foreground font-medium">Q: {item.question}</p>
            </div>
            <div className="p-3 rounded-lg bg-card border border-border">
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{item.answer}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && handleAsk()}
          placeholder="Ask about your business..."
          className="flex-1 px-4 py-2 rounded-lg bg-input border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          disabled={loading || !process.env.NEXT_PUBLIC_GEMINI_API_KEY}
        />
        <button
          onClick={handleAsk}
          disabled={loading || !question.trim() || !process.env.NEXT_PUBLIC_GEMINI_API_KEY}
          className="px-4 py-2 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 disabled:opacity-50 transition flex items-center gap-2"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </button>
      </div>
    </div>
  )
}
