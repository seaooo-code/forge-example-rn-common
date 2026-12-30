import {AppRegistry} from 'react-native';
import CommonApp from './src/CommonApp';
import moduleConfig from './forge.module.json';

AppRegistry.registerComponent(moduleConfig.componentName, () => CommonApp);
