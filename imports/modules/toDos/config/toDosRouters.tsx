import ToDosContainer from '../toDosContainer';
import { IRoute } from '/imports/modules/modulesTypings';

export const toDosRouterList: (IRoute | null)[] = [
	{
		path: '/toDos/:screenState/:todoId',
		component: ToDosContainer,
		isProtected: false
	},
	{
		path: '/toDos/:screenState',
		component: ToDosContainer,
		isProtected: false
	},
	{
		path: '/toDos',
		component: ToDosContainer,
		isProtected: false
	}
];
