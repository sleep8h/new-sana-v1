// store/index.js
import { createStore } from 'vuex';

export default createStore({
  state: {
    uid: '',
    ticket: '',
    language: 'en',// 默认值
	dirChange:false,
	code:'BR'
  },
  mutations: {
    setParams(state, { uid, ticket, language,dirChange,code}) {
      state.uid = uid || state.uid;
      state.ticket = ticket || state.ticket;
      state.language = language || state.language;
	  state.dirChange = dirChange || state.dirChange;
	  state.code = code || state.code;
    }
  }
});