"use client";

import { useState } from "react";
import { useAudioMeter } from "@/hooks/useAudioMeter";
import { DecibelMeter } from "@/components/DecibelMeter";
import { ThresholdSlider } from "@/components/ThresholdSlider";
import { WarningOverlay } from "@/components/WarningOverlay";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AlertCircle, Mic, MicOff } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function Home() {
  const { decibel, isListening, error, startListening, stopListening } =
    useAudioMeter();
  const [threshold, setThreshold] = useState(70);
  const showWarning = isListening && decibel >= threshold;

  return (
    <main className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <WarningOverlay show={showWarning} />

      <div className="w-full max-w-md space-y-6 z-10">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl bg-linear-to-r from-primary to-blue-600 bg-clip-text text-transparent">
            Too Loud!!
          </h1>
          <p className="text-muted-foreground">
            Noise level monitoring to keep your neighbors happy.
          </p>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Card className="border-2 shadow-lg">
          <CardHeader>
            <CardTitle className="flex justify-between items-center">
              <span>Monitor</span>
              {isListening ? (
                <span className="flex h-3 w-3 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                </span>
              ) : (
                <span className="h-3 w-3 rounded-full bg-slate-300"></span>
              )}
            </CardTitle>
            <CardDescription>
              Real-time decibel level from your microphone.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            <DecibelMeter decibel={decibel} threshold={threshold} />

            <ThresholdSlider value={threshold} onChange={setThreshold} />

            <div className="pt-4">
              {!isListening ? (
                <Button
                  size="lg"
                  className="w-full font-bold text-lg h-14"
                  onClick={startListening}
                >
                  <Mic className="mr-2 h-5 w-5" /> Start Monitoring
                </Button>
              ) : (
                <Button
                  variant="destructive"
                  size="lg"
                  className="w-full font-bold text-lg h-14"
                  onClick={stopListening}
                >
                  <MicOff className="mr-2 h-5 w-5" /> Stop Monitoring
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="text-center text-xs text-muted-foreground">
          <p>This app requires microphone permissions to function.</p>
          <p>Audio data is processed locally and never recorded.</p>
        </div>
      </div>
    </main>
  );
}
