import React, { useCallback } from 'react';
import { IDefaultContainerProps } from '/imports/typings/BoilerplateDefaultTypings';
import { useParams } from 'react-router-dom';
import { hasValue } from '/imports/libs/hasValue';
import ToDosListController from './pages/toDosList/toDosListController';
import ToDosDetailController from './pages/toDosDetail/toDosDetailController';

export interface IToDosModuleContext {
	state?: 'create' | 'view' | 'edit';
	id?: string;
}

export const ToDosModuleContext = React.createContext<IToDosModuleContext>({});

const ToDosContainer: React.FC<IDefaultContainerProps> = (props) => {
	let { screenState, todoId } = useParams();
	const state = screenState ?? props.screenState;
	const id = todoId ?? props.id;

	const validState = ['view', 'edit', 'create'];
	const isValidState = hasValue(state) && validState.includes(state!);

	const renderPage = useCallback(() => {
		if (!isValidState) return <ToDosListController />;
		return <ToDosDetailController />;
	}, [isValidState]);

	const providerValue = {
		state: !isValidState ? undefined : (state as 'create' | 'view' | 'edit' | undefined),
		id
	};

	return <ToDosModuleContext.Provider value={providerValue}>{renderPage()}</ToDosModuleContext.Provider>;
};

export default ToDosContainer;
