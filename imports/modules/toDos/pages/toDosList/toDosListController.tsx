import React, { useCallback, useMemo, useContext, useState } from 'react';
import ToDosListView from './toDosListView';
import { nanoid } from 'nanoid';
import { useNavigate } from 'react-router-dom';
import { useTracker } from 'meteor/react-meteor-data';
import { ISchema } from '/imports/typings/ISchema';
import { IToDos } from '../../api/toDosSch';
import { toDosApi } from '../../api/toDosApi';
import { Meteor } from 'meteor/meteor';
import AppLayoutContext, { IAppLayoutContext } from '/imports/app/appLayoutProvider/appLayoutContext';
import DeleteDialog from '/imports/ui/appComponents/showDialog/custom/deleteDialog/deleteDialog';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import SysIcon from '/imports/ui/components/sysIcon/sysIcon';

interface IInitialConfig {
	sortProperties: { field: string; sortAscending: boolean };
	filter: Object;
	searchBy: string | null;
	viewComplexTable: boolean;
}

interface IToDosListControllerContext {
	onAddButtonClick: () => void;
	onDeleteButtonClick: (row: any) => void;
	onToggleStatusClick: (todo: IToDos) => void;
	onViewButtonClick: (row: any) => void;
	onEditButtonClick: (row: any) => void;
	viewModalState: { open: boolean; todo: IToDos | null };
	onCloseModal: () => void;
	toDosList: IToDos[];
	schema: ISchema<any>;
	loading: boolean;
	onChangeTextField: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

export const ToDosListControllerContext = React.createContext<IToDosListControllerContext>(
	{} as IToDosListControllerContext
);

const initialConfig = {
	sortProperties: { field: 'createdAt', sortAscending: false },
	filter: {},
	searchBy: null,
	viewComplexTable: false
};

const ToDosListController = () => {
	const [config, setConfig] = React.useState<IInitialConfig>(initialConfig);
	const navigate = useNavigate();
	const sysLayoutContext = useContext<IAppLayoutContext>(AppLayoutContext);
	const { sortProperties, filter } = config;
	const { description } = toDosApi.getSchema();

	const toDosSchReduzido = useMemo(
		() => ({
			description,
			situacaoVisual: { type: String, label: 'Situação' }
		}),
		[description]
	);

	const [viewModalState, setViewModalState] = useState<{ open: boolean; todo: IToDos | null }>({
		open: false,
		todo: null
	});

	const sort = {
		[sortProperties.field]: sortProperties.sortAscending ? 1 : -1
	};

	const { loading, toDos } = useTracker(() => {
		const subHandle = toDosApi.subscribe('toDosList', filter, {
			sort
		});
		const toDos = subHandle?.ready() ? toDosApi.find(filter, { sort }).fetch() : [];
		return {
			toDos,
			loading: !!subHandle && !subHandle.ready(),
			total: subHandle ? subHandle.total : toDos.length
		};
	}, [config]);

	const toDosTratados = useMemo(() => {
		return toDos.map((todo) => {
			const isConcluida = todo.status === 'Concluída';
			return {
				...todo,
				situacaoVisual: (
					<Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
						<SysIcon
							name={isConcluida ? 'checkCircle' : 'warningAmber'}
							style={{ color: isConcluida ? '#2e7d32' : '#ed6c02' }}
						/>
						<Typography variant="body2">{todo.status}</Typography>
					</Box>
				)
			};
		});
	}, [toDos]);

	const onViewButtonClick = useCallback((row: any) => {
		setViewModalState({ open: true, todo: row });
	}, []);

	const onCloseModal = useCallback(() => {
		setViewModalState({ open: false, todo: null });
	}, []);

	const onEditButtonClick = useCallback(
		(row: any) => {
			const user = Meteor.user() as any;
			const currentUsername = user?.username || user?.profile?.name || '';

			if (row.createdByName && row.createdByName !== currentUsername) {
				sysLayoutContext.showNotification({
					message: 'Acesso negado: Você não pode editar uma tarefa de outro usuário!',
					type: 'error'
				});
				return;
			}
			navigate('/toDos/edit/' + row._id);
		},
		[navigate, sysLayoutContext]
	);

	const onAddButtonClick = useCallback(() => {
		const newDocumentId = nanoid();
		navigate(`/toDos/create/${newDocumentId}`);
	}, []);

	const onDeleteButtonClick = useCallback(
		(row: any) => {
			const user = Meteor.user() as any;
			const currentUsername = user?.username || user?.profile?.name || '';

			if (row.createdByName && row.createdByName !== currentUsername) {
				sysLayoutContext.showNotification({
					message: 'Acesso negado: Você não pode excluir uma tarefa de outro usuário!',
					type: 'error'
				});
				return;
			}

			DeleteDialog({
				showDialog: sysLayoutContext.showDialog,
				closeDialog: sysLayoutContext.closeDialog,
				title: `Excluir Tarefa`,
				message: `Tem certeza que deseja excluir a tarefa "${row.description}"?`,
				onDeleteConfirm: () => {
					toDosApi.remove(row, (err: any, res: any) => {
						if (err) {
							sysLayoutContext.showNotification({
								message: err.reason || 'Erro ao excluir tarefa!',
								type: 'error'
							});
						} else {
							sysLayoutContext.showNotification({
								message: res?.message || 'Tarefa excluída com sucesso!',
								type: 'success'
							});
						}
					});
				}
			});
		},
		[sysLayoutContext]
	);

	const onToggleStatusClick = useCallback(
		(todo: IToDos) => {
			const user = Meteor.user() as any;
			const currentUsername = user?.username || user?.profile?.name || '';

			if (todo.createdByName && todo.createdByName !== currentUsername) {
				sysLayoutContext.showNotification({
					message: 'Acesso negado: Somente o criador da tarefa pode alterar o status!',
					type: 'error'
				});
				return;
			}

			const newStatus = todo.status === 'Concluída' ? 'Não concluída' : 'Concluída';
			toDosApi.update({ ...todo, status: newStatus }, (err: any, res: any) => {
				if (err) {
					sysLayoutContext.showNotification({
						message: err.reason || 'Erro ao atualizar status da tarefa!',
						type: 'error'
					});
				} else {
					sysLayoutContext.showNotification({
						message: res?.message || 'Status atualizado com sucesso!',
						type: 'success'
					});
				}
			});
		},
		[sysLayoutContext]
	);

	const onChangeTextField = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
		const { value } = event.target;
		const delayedSearch = setTimeout(() => {
			setConfig((prev) => ({
				...prev,
				filter: { ...prev.filter, description: { $regex: value.trim(), $options: 'i' } }
			}));
		}, 1000);
		return () => clearTimeout(delayedSearch);
	}, []);

	const providerValues: IToDosListControllerContext = useMemo(
		() => ({
			onAddButtonClick,
			onDeleteButtonClick,
			onToggleStatusClick,
			onViewButtonClick,
			onEditButtonClick,
			viewModalState,
			onCloseModal,
			toDosList: toDosTratados,
			schema: toDosSchReduzido,
			loading,
			onChangeTextField
		}),
		[
			toDosTratados,
			loading,
			onAddButtonClick,
			onDeleteButtonClick,
			onToggleStatusClick,
			onChangeTextField,
			onViewButtonClick,
			onEditButtonClick,
			viewModalState,
			onCloseModal,
			toDosSchReduzido
		]
	);
	return (
		<ToDosListControllerContext.Provider value={providerValues}>
			<ToDosListView />
		</ToDosListControllerContext.Provider>
	);
};

export default ToDosListController;
