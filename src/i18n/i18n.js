import {createI18n} from "vue-i18n";
import en from "./en.json";
import zh from "./zh.json"

export default createI18n({

    legacy:false,
    locale:"zh",
    fallbackLocale:"en",
    message:{
        zh,
        en
    }

})