import React from 'react';
import { IAppMenu } from '/imports/modules/modulesTypings';
import SysIcon from '/imports/ui/components/sysIcon/sysIcon';

export const toDosAppMenu: (IAppMenu | null)[] = [
	{
		path: '/toDos',
		name: 'Minhas Tarefas',
		icon: <SysIcon name={'addCircle'} />
	}
];
