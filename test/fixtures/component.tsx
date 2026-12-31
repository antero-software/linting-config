import { useState } from 'react';
import React from 'react';

type Props = { title: string; onSelect: () => void };

export function Component({ title, onSelect }: Props) {
  const [items] = useState<string[]>([]);
  return (
    <>
      <img src="a.png" />
      <a href="#">link</a>
      <div onClick={onSelect} className="b" id="a" title={title}>
        {items.map((item, index) => (
          <span key={index} {...{ item }}>
            {item}
          </span>
        ))}
      </div>
    </>
  );
}

export default React.memo(Component);
