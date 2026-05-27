import React from 'react';
import Typography from '@mui/material/Typography';
import HomeStyles from './homeStyle';
import { useTracker } from 'meteor/react-meteor-data';
import { Meteor } from 'meteor/meteor';
import { useNavigate } from 'react-router-dom';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Paper from '@mui/material/Paper';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Divider from '@mui/material/Divider';
import { toDosApi } from '/imports/modules/toDos/api/toDosApi';

const Home: React.FC = () => {
	const { Container, Header, RowButtons } = HomeStyles;
	const navigate = useNavigate();
	const user = useTracker(() => Meteor.user() as any);
	const currentUsername = user?.username || user?.profile?.name || 'Usuário';

	const { loading, tarefasRecentes } = useTracker(() => {
		const subHandle = toDosApi.subscribe('toDosRecent', {});
		const tarefas = subHandle?.ready() ? toDosApi.find({}, { sort: { createdAt: -1 } }).fetch() : [];

		return {
			loading: !subHandle?.ready(),
			tarefasRecentes: tarefas
		};
	}, []);

	return (
		<Container>
			<Header>
				<Typography variant="h1">Olá, {currentUsername}</Typography>
				<Typography variant="body1" textAlign={'justify'}>
					Seus projetos muito mais organizados. Veja as tarefas adicionadas por seu time, por você e para você!
				</Typography>
			</Header>

			<Box sx={{ width: '100%', maxWidth: '800px' }}>
				<Typography variant="h5" sx={{ mb: 2 }}>
					Atividades recentes
				</Typography>

				{loading ? (
					<Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
						<CircularProgress size={24} />
						<Typography>Carregando as últimas tarefas...</Typography>
					</Box>
				) : tarefasRecentes.length === 0 ? (
					<Typography>Nenhuma tarefa recente encontrada no sistema.</Typography>
				) : (
					<Paper elevation={1}>
						<List disablePadding>
							{tarefasRecentes.map((tarefa, index) => (
								<React.Fragment key={tarefa._id}>
									<ListItem>
										<ListItemText primary={tarefa.description} secondary={`Situação: ${tarefa.status}`} />
									</ListItem>
									{index < tarefasRecentes.length - 1 && <Divider />}
								</React.Fragment>
							))}
						</List>
					</Paper>
				)}
			</Box>

			<RowButtons>
				<Button variant="contained" color="primary" size="large" onClick={() => navigate('/toDos')}>
					Minhas Tarefas
				</Button>
			</RowButtons>
		</Container>
	);
};

export default Home;
