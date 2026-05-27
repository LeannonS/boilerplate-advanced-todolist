import React, { useContext } from 'react';
import { ToDosDetailControllerContext } from './toDosDetailController';
import { ToDosModuleContext } from '../../toDosContainer';
import ToDosDetailStyles from './toDosDetailStyles';
import SysForm from '/imports/ui/components/sysForm/sysForm';
import SysTextField from '/imports/ui/components/sysFormFields/sysTextField/sysTextField';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import { SysSelectField } from '/imports/ui/components/sysFormFields/sysSelectField/sysSelectField';
import SysFormButton from '/imports/ui/components/sysFormFields/sysFormButton/sysFormButton';
import SysIcon from '/imports/ui/components/sysIcon/sysIcon';
import { useNavigate } from 'react-router-dom';
import CircularProgress from '@mui/material/CircularProgress';
import Box from '@mui/material/Box';
import { toDosApi } from '../../api/toDosApi';
import SysSwitch from '/imports/ui/components/sysFormFields/sysSwitch/sysSwitch';

const ToDosDetailView = () => {
	const controller = useContext(ToDosDetailControllerContext);
	const { state } = useContext(ToDosModuleContext);
	const navigate = useNavigate();

	const isView = state === 'view';
	const isEdit = state === 'edit';
	const isCreate = state === 'create';

	const { Container, Body, Header, Footer, FormColumn, LoadingContainer } = ToDosDetailStyles;

	if (controller.loading) {
		return (
			<LoadingContainer>
				<CircularProgress />
				<Typography sx={{ mt: 2 }}>Carregando dados da tarefa...</Typography>
			</LoadingContainer>
		);
	}

	return (
		<Container>
			<Header>
				{isView && (
					<IconButton onClick={() => navigate('/toDos')}>
						<SysIcon name={'arrowBack'} />
					</IconButton>
				)}
				<Typography variant="h5" sx={{ flexGrow: 1 }}>
					{isCreate ? 'Adicionar tarefa' : isEdit ? 'Editar tarefa' : 'Detalhes da tarefa'}
				</Typography>
				<IconButton
					onClick={!isView ? () => navigate('/toDos') : () => navigate(`/toDos/edit/${controller.todoDoc?._id}`)}>
					{!isView ? <SysIcon name={'close'} /> : <SysIcon name={'edit'} />}
				</IconButton>
			</Header>

			<SysForm
				mode={state}
				schema={toDosApi.getSchema()}
				doc={controller.todoDoc || {}}
				onSubmit={controller.onSubmit}
				loading={controller.loading}>
				<Body>
					<FormColumn>
						<SysTextField name={'description'} placeholder={'Ex.: Lavar roupa'} />
						<SysSelectField name={'status'} />
						<SysSwitch name={'isPersonal'} label={'Definir como Tarefa Pessoal?'} />
					</FormColumn>
				</Body>

				<Footer>
					{!isView && (
						<Button variant="outlined" startIcon={<SysIcon name={'close'} />} onClick={() => navigate('/toDos')}>
							Cancelar
						</Button>
					)}
					<SysFormButton>Salvar</SysFormButton>
				</Footer>
			</SysForm>
		</Container>
	);
};

export default ToDosDetailView;
