import { memo } from 'react';
import { IsoGroup, IsoTree } from '@/src/shared/ui/Iso';
import type { ForestTree } from '../../model/forest';

interface ForestProps {
  trees: readonly ForestTree[];
  dim: boolean;
}

/** Рощи вокруг аэропорта: статичный фон, на крупных планах гаснет вместе с остальным */
function ForestBase({ trees, dim }: ForestProps) {
  return (
    <IsoGroup dim={dim}>
      <g aria-hidden="true">
        {trees.map((tree) => (
          <IsoTree key={`${tree.x}:${tree.y}`} at={[tree.x, tree.y]} kind={tree.kind} size={tree.size} />
        ))}
      </g>
    </IsoGroup>
  );
}

export const Forest = memo(ForestBase);
