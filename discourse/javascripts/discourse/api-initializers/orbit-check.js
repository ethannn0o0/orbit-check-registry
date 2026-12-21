import { apiInitializer } from 'discourse/lib/api';
import { decorate } from '../lib/orbit-report';
import { baseline } from '../lib/orbit-baseline';

export default apiInitializer((api) => {
  api.decorateCookedElement((element) => decorate(element, baseline), {
    id: 'orbit-check-report-cards',
    onlyStream: true,
  });
});
