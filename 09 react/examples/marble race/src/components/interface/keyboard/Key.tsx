import cn from 'classnames';

interface KeyProps {
  size?: 'default' | 'large';
  active?: boolean;
}

function Key(props: KeyProps) {
  const { size = 'default', active = false } = props;

  return (
    <div
      className={cn('size-10 m-1 border-2 border-white', {
        'w-[144px]': size === 'large',
        'bg-white/30': !active,
        'bg-white/80': active,
      })}></div>
  );
}

export default Key;
