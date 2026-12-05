import { memo, type ReactNode } from 'react';
import { IsoCircle, IsoLine, Panel, Plate, Prism, type IsoTone } from '@/src/shared/ui/Iso';
import cls from '../SiteScene.module.scss';

/**
 * Модели «актёров» в локальных координатах вокруг (0, 0, 0) — их переносит IsoActor.
 */

// ===================
// Люди
// ===================

export type FigureRole = 'staff' | 'contractor' | 'buyer';

const FIGURE_TONE: Record<FigureRole, IsoTone> = {
  staff: 'brand',
  contractor: 'paper',
  buyer: 'glass',
};

interface FigureProps {
  role?: FigureRole;
  /** Каска — на площадке; покупатель и менеджеры без неё */
  helmet?: boolean;
}

/** Фигурка человека: корпус, голова и каска */
function FigureBase({ role = 'staff', helmet = role !== 'buyer' }: FigureProps) {
  return (
    <g>
      <IsoCircle className={cls.shadow} at={[0, 0, 0]} r={6} />
      <Prism x={-4} y={-4} w={8} d={8} h={15} r={4} tone={FIGURE_TONE[role]} ink="hair" hatch={false} />
      <Prism x={-3.5} y={-3.5} z={15} w={7} d={7} h={7} r={3.5} tone="paper" ink="hair" hatch={false} />
      {helmet && <Prism x={-4.5} y={-4.5} z={20} w={9} d={9} h={2.5} r={4.5} tone="paper" ink="normal" hatch={false} />}
    </g>
  );
}

export const Figure = memo(FigureBase);

// ===================
// Машины: модель вытянута вдоль y, кабина спереди (меньший y) — едет «внутрь» площадки
// ===================

interface TruckProps {
  /** Груз на платформе */
  cargo?: boolean;
  /** Фургон подрядчика вместо грузовика */
  van?: boolean;
}

function TruckBase({ cargo = false, van = false }: TruckProps) {
  const len = van ? 40 : 62;
  return (
    <g>
      <IsoCircle className={cls.shadow} at={[0, -len / 2, 0]} r={len / 2.2} />
      {van ? (
        <Prism x={-11} y={-len} z={3} w={22} d={len} h={18} r={3} tone="paper" />
      ) : (
        <>
          <Plate x={-12} y={-len + 22} z={8} w={24} d={len - 22} tone="paper" />
          <Prism x={-12} y={-len + 22} z={3} w={24} d={len - 22} h={5} tone="paper" ink="hair" />
          {cargo && <Prism x={-9} y={-len + 26} z={8} w={18} d={30} h={12} tone="paper" ink="hair" />}
        </>
      )}
      <Prism x={-12} y={-len} z={3} w={24} d={van ? 12 : 20} h={van ? 20 : 22} r={3} tone="paper">
        <Panel
          tone="glass"
          ink="hair"
          face="right"
          points={[
            [12, -len + 3, 12],
            [12, -len + (van ? 10 : 17), 12],
            [12, -len + (van ? 10 : 17), 21],
            [12, -len + 3, 21],
          ]}
        />
      </Prism>
    </g>
  );
}

export const Truck = memo(TruckBase);

// ===================
// Грузы, документы
// ===================

/** Паллета с упакованным грузом, по центру начала координат */
function PalletBase({ tone = 'paper' }: { tone?: IsoTone }) {
  return (
    <g>
      <Prism x={-15} y={-13} w={30} d={26} h={4} tone="paper" ink="hair" hatch={false} />
      <Prism x={-13} y={-11} z={4} w={26} d={22} h={11} tone={tone} ink="normal" hatch={false} />
    </g>
  );
}

export const Pallet = memo(PalletBase);

/** Лист документа, стоящий лицом к зрителю: ВОР, КП, акт, протокол */
function SheetBase({ tone = 'paper', lines = 3 }: { tone?: IsoTone; lines?: number }) {
  return (
    <Prism x={-8} y={-1} w={16} d={2} h={20} tone={tone} ink="normal" hatch={false}>
      {Array.from({ length: lines }, (_, i) => (
        <IsoLine key={i} points={[[-5, 1, 15 - i * 4], [i === lines - 1 ? 1 : 5, 1, 15 - i * 4]]} ink="hair" />
      ))}
    </Prism>
  );
}

export const Sheet = memo(SheetBase);

/** Метка дефекта на плане: кольцо, ножка и головка цвета статуса */
function DefectPinBase({ tone }: { tone: IsoTone }) {
  return (
    <g>
      <IsoCircle className={cls.pinRing} at={[0, 0, 0]} r={9} />
      <IsoLine points={[[0, 0, 0], [0, 0, 22]]} ink="normal" />
      <Prism x={-5} y={-5} z={22} w={10} d={10} h={10} r={5} tone={tone} ink="normal" hatch={false} />
    </g>
  );
}

export const DefectPin = memo(DefectPinBase);

/** Ключ от квартиры: брелок и бородка */
function KeyBase() {
  return (
    <g>
      <Prism x={-6} y={-6} w={12} d={12} h={3} r={6} tone="paper" ink="normal" hatch={false} />
      <Prism x={6} y={-1.5} w={16} d={3} h={3} tone="paper" ink="normal" hatch={false} />
    </g>
  );
}

export const Key = memo(KeyBase);

// ===================
// Телефон инженера: большой, «вырастает» рядом с человеком
// ===================

export const PHONE = { w: 36, d: 4, h: 66, inset: 3 } as const;

/** Экранная точка на дисплее телефона (локальные координаты): u — по ширине, v — по высоте, от низа */
export const onPhone = (u: number, v: number): [number, number, number] => [-PHONE.w / 2 + PHONE.inset + u, PHONE.d / 2, v];

interface PhoneProps {
  /** Содержимое экрана — панели и линии на лицевой грани (используйте onPhone) */
  children?: ReactNode;
}

function PhoneBase({ children }: PhoneProps) {
  const x0 = -PHONE.w / 2;
  const y = PHONE.d / 2;
  return (
    <Prism x={x0} y={-PHONE.d / 2} w={PHONE.w} d={PHONE.d} h={PHONE.h} r={2} tone="screen" ink="normal" hatch={false}>
      <Panel
        tone="paper"
        ink="none"
        points={[
          [x0 + PHONE.inset, y, PHONE.inset + 4],
          [x0 + PHONE.w - PHONE.inset, y, PHONE.inset + 4],
          [x0 + PHONE.w - PHONE.inset, y, PHONE.h - PHONE.inset],
          [x0 + PHONE.inset, y, PHONE.h - PHONE.inset],
        ]}
      />
      {children}
    </Prism>
  );
}

export const Phone = memo(PhoneBase);
