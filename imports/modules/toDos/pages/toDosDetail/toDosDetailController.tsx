import React, { useContext, useCallback, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTracker } from 'meteor/react-meteor-data';
import { Meteor } from 'meteor/meteor';
import { toDosApi } from '../../api/toDosApi';
import { IToDos } from '../../api/toDosSch';
import { ToDosModuleContext } from '../../toDosContainer';
import ToDosDetailView from './toDosDetailView';
import AppLayoutContext, { IAppLayoutContext } from '/imports/app/appLayoutProvider/appLayoutContext';

interface IToDosDetailControllerContext {
	screenState?: 'create' | 'view' | 'edit';
	todoDoc: IToDos | null;
	loading: boolean;
	onSubmit: (doc: IToDos) => void;
}

export const ToDosDetailControllerContext = React.createContext<IToDosDetailControllerContext>(
	{} as IToDosDetailControllerContext
);

const ToDosDetailController = () => {
	const navigate = useNavigate();
	const sysLayoutContext = useContext<IAppLayoutContext>(AppLayoutContext);
	const { state, id } = useContext(ToDosModuleContext);
	const user = Meteor.user() as any;
	const currentUsername = user?.username || user?.profile?.name || '';

	const { loading, todoDoc } = useTracker(() => {
		if (!id || state === 'create') {
			return { loading: false, todoDoc: null };
		}

		const subHandle = toDosApi.subscribe('toDosList', { _id: id });
		const doc = toDosApi.findOne({ _id: id }) as IToDos;

		return {
			loading: !!subHandle && !subHandle.ready(),
			todoDoc: doc
		};
	}, [state, id]);

	useEffect(() => {
		if (!loading && todoDoc && state === 'edit') {
			if (todoDoc.createdByName !== currentUsername) {
				sysLayoutContext.showNotification({
					message: 'Acesso negado: Você não pode editar uma tarefa de outro usuário!',
					type: 'error'
				});
				navigate(`/toDos/view/${todoDoc._id}`);
			}
		}
	}, [loading, todoDoc, state, currentUsername, navigate, sysLayoutContext]);

	const onSubmit = useCallback(
		(doc: IToDos) => {
			if (state === 'create') {
				const docWithUser = {
					...doc,
					createdByName: currentUsername || 'Usuário',
					createdAt: new Date()
				};

				toDosApi.insert(docWithUser, (err: any, res: any) => {
					if (err) {
						sysLayoutContext.showNotification({
							message: err.reason || 'Erro ao cadastrar tarefa!',
							type: 'error'
						});
					} else {
						sysLayoutContext.showNotification({
							message: res?.message || 'Tarefa salva com sucesso!',
							type: 'success'
						});
						navigate('/toDos');
					}
				});
			} else {
				if (todoDoc?.createdByName !== currentUsername) {
					sysLayoutContext.showNotification({
						message: 'Acesso negado: Operação de escrita não permitida para este usuário.',
						type: 'error'
					});
					return;
				}

				toDosApi.update(doc, (err: any, res: any) => {
					if (err) {
						sysLayoutContext.showNotification({
							message: err.reason || 'Erro ao atualizar tarefa!',
							type: 'error'
						});
					} else {
						sysLayoutContext.showNotification({
							message: res?.message || 'Tarefa atualizada com sucesso!',
							type: 'success'
						});
						navigate('/toDos');
					}
				});
			}
		},
		[state, navigate, sysLayoutContext, currentUsername, todoDoc]
	);

	const providerValues = useMemo(
		() => ({
			screenState: state,
			todoDoc,
			loading,
			onSubmit
		}),
		[state, todoDoc, loading, onSubmit]
	);

	return (
		<ToDosDetailControllerContext.Provider value={providerValues}>
			<ToDosDetailView />
		</ToDosDetailControllerContext.Provider>
	);
};

export default ToDosDetailController;
