import { IDoc } from '/imports/typings/IDoc';
import { ISchema } from '/imports/typings/ISchema';

export const toDosSch: ISchema<IToDos> = {
	description: {
		type: String,
		label: 'Descrição',
		optional: false
	},
	status: {
		type: String,
		label: 'Situação',
		optional: false,
		defaultValue: 'Não concluída',
		options: () => [
			{ value: 'Não concluída', label: 'Não concluída' },
			{ value: 'Concluída', label: 'Concluída' }
		]
	},
	createdByName: {
		type: String,
		label: 'Criado por',
		optional: true
	},
	isPersonal: {
		type: Boolean,
		label: 'Tarefa Pessoal',
		optional: true,
		defaultValue: false
	},
	createdAt: {
		type: Date,
		label: 'Data de Criação',
		optional: true
	}
};

export interface IToDos extends IDoc {
	description: string;
	status: 'Não concluída' | 'Concluída';
	createdByName?: string;
	isPersonal?: boolean;
	createdAt?: Date;
}
