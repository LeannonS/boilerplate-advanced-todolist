import { toDosRouterList } from './toDosRouters';
import { toDosAppMenu } from './toDosAppMenu';
import { IModuleHub } from '../../modulesTypings';

const ToDos: IModuleHub = {
	pagesRouterList: toDosRouterList,
	pagesMenuItemList: toDosAppMenu
};

export default ToDos;
