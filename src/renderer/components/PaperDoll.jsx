import React, { useMemo, useState } from 'react';
import { Stage, Layer, Rect, Circle, Text } from 'react-konva';

const DOLL_WIDTH = 120;
const DOLL_HEIGHT = 200;

/**
 * Simple paper doll: silhouette with optional slot highlights.
 * Equipped items can be shown as overlays (layer by slot name).
 */
export function PaperDoll({ equippedBySlot = {}, onSlotClick, selectedSlot }) {
  const [hoveredSlot, setHoveredSlot] = useState(null);

  const slots = useMemo(
    () => [
    { id: 'head', x: 50, y: 5, w: 20, h: 20 },
    { id: 'neck', x: 52, y: 28, w: 16, h: 12 },
    { id: 'back', x: 45, y: 45, w: 30, h: 40 },
    { id: 'belt', x: 48, y: 95, w: 24, h: 12 },
    { id: 'hands', x: 35, y: 70, w: 50, h: 25 },
    { id: 'boot_l', x: 42, y: 175, w: 18, h: 22 },
    { id: 'boot_r', x: 60, y: 175, w: 18, h: 22 },
    ],
    []
  );

  const slotStyle = (slotId) => {
    const isEquipped = Boolean(equippedBySlot[slotId]);
    const isSelected = selectedSlot === slotId;
    const isHovered = hoveredSlot === slotId;
    if (isSelected) {
      return { fill: 'rgba(12,127,242,0.35)', stroke: '#0c7ff2', strokeWidth: 2 };
    }
    if (isHovered) {
      return { fill: 'rgba(12,127,242,0.2)', stroke: '#0c7ff2', strokeWidth: 1.5 };
    }
    if (isEquipped) {
      return { fill: 'rgba(74, 222, 128, 0.35)', stroke: '#2f855a', strokeWidth: 1 };
    }
    return { fill: 'rgba(255,255,255,0.12)', stroke: '#718096', strokeWidth: 1 };
  };

  return (
    <Stage width={DOLL_WIDTH} height={DOLL_HEIGHT} scaleX={1} scaleY={1}>
      <Layer>
        {/* Body silhouette */}
        <Rect x={46} y={35} width={28} height={85} fill="#8b93a1" cornerRadius={8} />
        <Rect x={41} y={24} width={38} height={30} fill="#8b93a1" cornerRadius={10} />
        <Rect x={36} y={58} width={12} height={45} fill="#8b93a1" cornerRadius={6} />
        <Rect x={72} y={58} width={12} height={45} fill="#8b93a1" cornerRadius={6} />
        <Rect x={48} y={120} width={10} height={55} fill="#8b93a1" cornerRadius={6} />
        <Rect x={62} y={120} width={10} height={55} fill="#8b93a1" cornerRadius={6} />
        <Circle x={60} y={18} radius={14} fill="#8b93a1" />
      </Layer>
      <Layer>
        {slots.map((s) => (
          <Rect
            key={s.id}
            x={s.x}
            y={s.y}
            width={s.w}
            height={s.h}
            fill={slotStyle(s.id).fill}
            stroke={slotStyle(s.id).stroke}
            strokeWidth={slotStyle(s.id).strokeWidth}
            cornerRadius={2}
            onClick={() => onSlotClick?.(s.id)}
            onTap={() => onSlotClick?.(s.id)}
            onMouseEnter={() => setHoveredSlot(s.id)}
            onMouseLeave={() => setHoveredSlot(null)}
          />
        ))}
      </Layer>
      <Layer>
        {slots.map((s) =>
          equippedBySlot[s.id] ? (
            <Text
              key={`t-${s.id}`}
              x={s.x}
              y={s.y + s.h / 2 - 6}
              width={s.w}
              text={equippedBySlot[s.id].slice(0, 6)}
              fontSize={9}
              fill="#fff"
              align="center"
              listening={false}
            />
          ) : null
        )}
      </Layer>
    </Stage>
  );
}
