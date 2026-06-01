import { Meteor } from 'meteor/meteor';
import { toDosSch, IToDos } from './toDosSch';
import { ProductServerBase } from '/imports/api/productServerBase';

class ToDosServerApi extends ProductServerBase<IToDos> {
	constructor() {
		super('toDos', toDosSch);

		const self = this;

		this.addPublication('toDosList', async (filter = {}, options = {}) => {
			const currentUserId = Meteor.userId();
			const currentUser = currentUserId ? ((await Meteor.users.findOneAsync({ _id: currentUserId })) as any) : null;
			const currentUsername = currentUser?.username || currentUser?.profile?.name || '';

			const privacyFilter = {
				$or: [{ isPersonal: { $ne: true } }, { isPersonal: true, createdByName: currentUsername }]
			};

			const finalFilter = {
				...filter,
				...privacyFilter
			};

			return self.defaultListCollectionPublication(finalFilter, {
				projection: { description: 1, status: 1, createdBy: 1, createdByName: 1, createdAt: 1, isPersonal: 1 },
				...options
			});
		});

		this.addPublication('toDosRecent', async (filter = {}) => {
			const currentUserId = Meteor.userId();
			const currentUser = currentUserId ? ((await Meteor.users.findOneAsync({ _id: currentUserId })) as any) : null;
			const currentUsername = currentUser?.username || currentUser?.profile?.name || '';

			const privacyFilter = {
				$or: [{ isPersonal: { $ne: true } }, { isPersonal: true, createdByName: currentUsername }]
			};

			const finalFilter = {
				...filter,
				...privacyFilter
			};

			return this.defaultListCollectionPublication(finalFilter, {
				projection: { description: 1, status: 1, createdByName: 1, createdAt: 1 },
				sort: { createdAt: -1 },
				limit: 5
			});
		});
	}
}

export const toDosServerApi = new ToDosServerApi();
