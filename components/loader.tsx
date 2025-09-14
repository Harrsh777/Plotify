"use client"

import { cva } from "class-variance-authority"
import { HTMLMotionProps, motion } from "motion/react"
import { cn } from "@/lib/utils"

const loaderVariants = cva("flex gap-4 items-center justify-center", {
  variants: {
    messagePlacement: {
      bottom: "flex-col",
      top: "flex-col-reverse",
      right: "flex-row",
      left: "flex-row-reverse",
    },
  },
  defaultVariants: {
    messagePlacement: "bottom",
  },
})

export interface MorphingSquareProps {
  message?: string
  /**
   * Position of the message relative to the spinner.
   * @default bottom
   */
  messagePlacement?: "top" | "bottom" | "left" | "right"
  /**
   * Size of the loader
   * @default medium
   */
  size?: "small" | "medium" | "large"
  /**
   * Color theme of the loader
   * @default primary
   */
  theme?: "primary" | "secondary" | "success" | "warning" | "error"
}

export function MorphingSquare({
  className,
  message = "Loading...",
  messagePlacement = "bottom",
  size = "medium",
  theme = "primary",
  ...props
}: HTMLMotionProps<"div"> & MorphingSquareProps) {
  const sizeClasses = {
    small: "w-8 h-8",
    medium: "w-12 h-12",
    large: "w-16 h-16",
  }

  const themeClasses = {
    primary: "bg-gradient-to-br from-blue-500 to-purple-600",
    secondary: "bg-gradient-to-br from-gray-500 to-gray-700",
    success: "bg-gradient-to-br from-green-500 to-emerald-600",
    warning: "bg-gradient-to-br from-yellow-500 to-orange-600",
    error: "bg-gradient-to-br from-red-500 to-pink-600",
  }

  const textSizeClasses = {
    small: "text-sm",
    medium: "text-base",
    large: "text-lg",
  }

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50">
      <div className={cn(loaderVariants({ messagePlacement }))}>
        {/* Main morphing square with enhanced animations */}
        <motion.div
          className={cn(
            "relative rounded-2xl shadow-2xl",
            sizeClasses[size],
            themeClasses[theme],
            className
          )}
          animate={{
            borderRadius: ["20%", "50%", "20%", "50%", "20%"],
            rotate: [0, 90, 180, 270, 360],
            scale: [1, 1.1, 1, 0.9, 1],
          }}
          transition={{
            duration: 3,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
          }}
          {...props}
        >
          {/* Inner glow effect */}
          <motion.div
            className="absolute inset-2 rounded-xl bg-white/20"
            animate={{
              opacity: [0.3, 0.8, 0.3],
            }}
            transition={{
              duration: 1.5,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
            }}
          />
          
          {/* Rotating inner element */}
          <motion.div
            className="absolute inset-3 rounded-lg bg-white/30"
            animate={{
              rotate: [0, -180, -360],
            }}
            transition={{
              duration: 2,
              repeat: Number.POSITIVE_INFINITY,
              ease: "linear",
            }}
          />
        </motion.div>

        {/* Enhanced message with typing animation */}
        {message && (
          <motion.div
            className={cn(
              "font-semibold text-gray-700 dark:text-gray-300",
              textSizeClasses[size]
            )}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <motion.span
              animate={{
                opacity: [1, 0.5, 1],
              }}
              transition={{
                duration: 1.5,
                repeat: Number.POSITIVE_INFINITY,
                ease: "easeInOut",
              }}
            >
              {message}
            </motion.span>
          </motion.div>
        )}

        {/* Floating dots animation */}
        <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 flex space-x-1">
          {[0, 1, 2].map((index) => (
            <motion.div
              key={index}
              className="w-2 h-2 bg-blue-500 rounded-full"
              animate={{
                y: [0, -10, 0],
                opacity: [0.5, 1, 0.5],
              }}
              transition={{
                duration: 1.5,
                repeat: Number.POSITIVE_INFINITY,
                delay: index * 0.2,
                ease: "easeInOut",
              }}
            />
          ))}
        </div>

        {/* Progress ring */}
        <motion.div
          className="absolute inset-0 rounded-2xl border-4 border-transparent border-t-blue-500"
          animate={{
            rotate: [0, 360],
          }}
          transition={{
            duration: 2,
            repeat: Number.POSITIVE_INFINITY,
            ease: "linear",
          }}
        />
      </div>
    </div>
  )
}