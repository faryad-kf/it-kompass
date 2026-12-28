import type { Lab } from './engine'
import * as desk from './desk'
import * as watch from './watch'
import * as directory from './directory'
import * as virtual from './virtual'
import * as cloud from './cloudadmin'
import { DeskView } from './DeskView'
import { WatchView } from './WatchView'
import { DirectoryView } from './DirectoryView'
import { VirtualView } from './VirtualView'
import { CloudView } from './CloudView'
import { labInfo } from './info'

const build = (id: string, x: Pick<Lab, 'initial' | 'exercises' | 'View'>): Lab => ({ ...labInfo.find(l => l.id === id)!, ...x })
export const labs: Lab[] = [
  build('service-desk', { initial: desk.initial, exercises: desk.exercises, View: DeskView }),
  build('monitoring', { initial: watch.initial, exercises: watch.exercises, View: WatchView }),
  build('active-directory', { initial: directory.initial, exercises: directory.exercises, View: DirectoryView }),
  build('virtualisation', { initial: virtual.initial, exercises: virtual.exercises, View: VirtualView }),
  build('microsoft-365', { initial: cloud.initial, exercises: cloud.exercises, View: CloudView }),
]
