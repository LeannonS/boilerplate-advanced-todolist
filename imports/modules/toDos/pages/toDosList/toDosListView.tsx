import React, { useContext } from 'react';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Pagination from '@mui/material/Pagination';
import { SysFab } from '/imports/ui/components/sysFab/sysFab';
import { ToDosListControllerContext } from './toDosListController';
import { useNavigate } from 'react-router-dom';
import { ComplexTable } from '/imports/ui/components/ComplexTable/ComplexTable';
import ToDosListStyles from './toDosListStyles';
import SysTextField from '/imports/ui/components/sysFormFields/sysTextField/sysTextField';
import SysIcon from '/imports/ui/components/sysIcon/sysIcon';

const ToDosListView = () => {
	const controller = useContext(ToDosListControllerContext);
	const navigate = useNavigate();

	const { Container, LoadingContainer, SearchContainer, ModalDetailsContainer, TableWrapper, PaginationWrapper } =
		ToDosListStyles;
	const pageCount = Math.ceil(controller.total / controller.limit) || 1;

	return (
		<Container>
			<Typography variant="h5">Lista de Tarefas</Typography>

			<SearchContainer>
				<SysTextField
					name="search"
					placeholder="Pesquisar por descrição"
					onChange={controller.onChangeTextField}
					startAdornment={<SysIcon name={'search'} />}
				/>
			</SearchContainer>

			{controller.loading ? (
				<LoadingContainer>
					<CircularProgress />
					<Typography variant="body1">Aguarde, carregando informações...</Typography>
				</LoadingContainer>
			) : (
				<TableWrapper>
					<ComplexTable
						data={controller.toDosList}
						schema={controller.schema}
						searchPlaceholder={'Pesquisar tarefa'}
						onRowClick={(row: any) => controller.onViewButtonClick(row.row || row)}
						onEdit={(row: any) => controller.onEditButtonClick(row.row || row)}
						onDelete={(row: any) => controller.onDeleteButtonClick(row.row || row)}
						actions={[
							{
								icon: <SysIcon name={'checkCircle'} />,
								label: 'Alterar Status',
								onClick: (row: any) => controller.onToggleStatusClick(row.row || row)
							}
						]}
					/>

					<PaginationWrapper>
						<Pagination
							count={pageCount}
							page={controller.page}
							onChange={controller.onChangePage}
							color="primary"
							shape="rounded"
						/>
					</PaginationWrapper>
				</TableWrapper>
			)}

			<SysFab
				variant="extended"
				text="Adicionar"
				startIcon={<SysIcon name={'add'} />}
				fixed={true}
				onClick={controller.onAddButtonClick}
			/>

			<Dialog open={controller.viewModalState.open} onClose={controller.onCloseModal} fullWidth maxWidth="sm">
				<DialogTitle>Detalhes da Tarefa</DialogTitle>
				<DialogContent dividers>
					{controller.viewModalState.todo && (
						<ModalDetailsContainer>
							<Typography variant="body1">
								<strong>Descrição:</strong> {controller.viewModalState.todo.description}
							</Typography>
							<Typography variant="body1">
								<strong>Situação:</strong> {controller.viewModalState.todo.status}
							</Typography>
						</ModalDetailsContainer>
					)}
				</DialogContent>
				<DialogActions>
					<Button onClick={controller.onCloseModal} color="primary" variant="contained">
						Fechar
					</Button>
				</DialogActions>
			</Dialog>
		</Container>
	);
};

export default ToDosListView;
