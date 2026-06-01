import React, { useCallback, useMemo, useContext, useState, useEffect } from 'react';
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
	toDosList: any[];
	schema: ISchema<any>;
	loading: boolean;
	onChangeTextField: (event: React.ChangeEvent<HTMLInputElement>) => void;
	page: number;
	limit: number;
	total: number;
	onChangePage: (event: React.ChangeEvent<unknown>, value: number) => void;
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
	const [page, setPage] = useState<number>(1);
	const [isTransitioning, setIsTransitioning] = useState<boolean>(false);
	const limit = 4;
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

	const sort = { [sortProperties.field]: sortProperties.sortAscending ? 1 : -1 };

	const { loading, toDos, total } = useTracker(() => {
		const skip = (page - 1) * limit;
		const options = { sort, skip, limit };
		const subHandle = toDosApi.subscribe('toDosList', filter, options);
		const toDos = subHandle?.ready() ? toDosApi.find(filter, { sort, limit }).fetch() : [];

		return {
			toDos,
			loading: !!subHandle && !subHandle.ready(),
			total: subHandle ? subHandle.total : 0
		};
	}, [config, page]);

	useEffect(() => {
		if (!loading) {
			setIsTransitioning(false);
		}
	}, [loading]);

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

	const onChangePage = useCallback(
		(event: React.ChangeEvent<unknown>, value: number) => {
			if (value !== page) {
				setIsTransitioning(true);
				setPage(value);
			}
		},
		[page]
	);

	const onChangeTextField = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
		const { value } = event.target;
		const delayedSearch = setTimeout(() => {
			setPage(1);
			setConfig((prev) => ({
				...prev,
				filter: { ...prev.filter, description: { $regex: value.trim(), $options: 'i' } }
			}));
		}, 1000);
		return () => clearTimeout(delayedSearch);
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
			DeleteDialog({
				showDialog: sysLayoutContext.showDialog,
				closeDialog: sysLayoutContext.closeDialog,
				title: `Excluir Tarefa`,
				message: `Tem certeza que deseja excluir a tarefa "${row.description}"?`,
				onDeleteConfirm: () => {
					toDosApi.remove(row, (err: any, res: any) => {
						if (err) {
							sysLayoutContext.showNotification({ message: err.reason || 'Erro ao excluir!', type: 'error' });
						} else {
							if (toDos.length === 1 && page > 1) setPage(page - 1);
							sysLayoutContext.showNotification({ message: res?.message || 'Excluída!', type: 'success' });
						}
					});
				}
			});
		},
		[sysLayoutContext, toDos.length, page]
	);

	const onToggleStatusClick = useCallback((todo: IToDos) => {
		const newStatus = todo.status === 'Concluída' ? 'Não concluída' : 'Concluída';
		toDosApi.update({ ...todo, status: newStatus });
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
			loading: loading || isTransitioning,
			onChangeTextField,
			page,
			limit,
			total,
			onChangePage
		}),
		[
			toDosTratados,
			loading,
			isTransitioning,
			onAddButtonClick,
			onDeleteButtonClick,
			onToggleStatusClick,
			onChangeTextField,
			onViewButtonClick,
			onEditButtonClick,
			viewModalState,
			onCloseModal,
			toDosSchReduzido,
			page,
			limit,
			total,
			onChangePage
		]
	);
	return (
		<ToDosListControllerContext.Provider value={providerValues}>
			<ToDosListView />
		</ToDosListControllerContext.Provider>
	);
};

export default ToDosListController;
