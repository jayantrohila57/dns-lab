'use client'

import type * as React from 'react'
import { cn } from '@/lib/utils'

export type SparklineVariant = 'dot' | 'steps'

export type SparklineProps = React.ComponentProps<'svg'> & {
  data: number[]
  variant?: SparklineVariant
  color?: string
  /** SVG viewBox height; rendered height is controlled via className. */
  height?: number
}

function buildPoints(data: number[], width: number, height: number) {
  const max = Math.max(1, ...data)
  const topPad = 3
  const bottomPad = 2
  const inner = height - topPad - bottomPad
  const lastIndex = Math.max(1, data.length - 1)

  return data.map((value, index) => ({
    x: (index / lastIndex) * width,
    y: topPad + inner - (value / max) * inner,
  }))
}

function Sparkline({
  data,
  variant = 'dot',
  color = 'var(--chart-1)',
  height = 28,
  className,
  ...props
}: SparklineProps) {
  const width = 96
  const points = buildPoints(data, width, height)

  const stepPath = () => {
    if (points.length === 0) {
      return ''
    }
    const first = points[0]
    let d = `M ${first.x} ${first.y}`
    for (let i = 1; i < points.length; i += 1) {
      const p = points[i]
      d += ` H ${p.x} V ${p.y}`
    }
    return d
  }

  const stepAreaPath = () => {
    const line = stepPath()
    if (!line) {
      return ''
    }
    const first = points[0]
    return `${line} V ${height} H ${first.x} Z`
  }

  const linePoints = points.map((p) => `${p.x},${p.y}`).join(' ')

  const ariaLabel = props['aria-label']

  return (
    <svg
      aria-hidden={ariaLabel ? undefined : true}
      className={cn('h-7 w-full', className)}
      role={ariaLabel ? 'img' : undefined}
      preserveAspectRatio="none"
      viewBox={`0 0 ${width} ${height}`}
      {...props}
    >
      {variant === 'dot' ? (
        <>
          <polyline
            className="opacity-40"
            fill="none"
            points={linePoints}
            stroke={color}
            strokeWidth={1.25}
            vectorEffect="non-scaling-stroke"
          />
          {points.map((p, index) => (
            <circle
              cx={p.x}
              cy={p.y}
              fill={color}
              key={index}
              r={2.25}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </>
      ) : (
        <>
          <path
            fill={color}
            fillOpacity={0.15}
            d={stepAreaPath()}
            vectorEffect="non-scaling-stroke"
          />
          <path
            d={stepPath()}
            fill="none"
            stroke={color}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            vectorEffect="non-scaling-stroke"
          />
        </>
      )}
    </svg>
  )
}

export { Sparkline }
