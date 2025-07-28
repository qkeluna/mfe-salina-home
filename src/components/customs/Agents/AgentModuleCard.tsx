import React, { useMemo } from 'react';
import { IconContext, IconType } from 'react-icons/lib';
import AnimatedCounter from '../AnimatedCounter/AnimatedCounter';
import { Flex } from '../Wrappers';

interface Props {
  title: string;
  count: string | number;
  icon: IconType | React.ReactNode;
}

const AgentModuleCard = ({ title, count, icon }: Props) => {
  const iconContextValue = useMemo(() => {
    return { size: '1.5em', className: 'react-icon' };
  }, []);

  return (
    <Flex
      variant="centered"
      className="bg-card-main py-1 px-2 rounded-md justify-between"
    >
      <div className="flex w-full items-center justify-between px-2 py-2 gap-1">
        <p className="text-sm flex items-center justify-center gap-2 font-normal text-placeholder-dark">
          <IconContext.Provider value={iconContextValue}>
            {typeof icon === 'function' ? React.createElement(icon) : icon}
          </IconContext.Provider>
          {title}
        </p>
        <p className="font-bold text-xl">
          <AnimatedCounter target={count} />
        </p>
      </div>
    </Flex>
  );
};

export default AgentModuleCard;
