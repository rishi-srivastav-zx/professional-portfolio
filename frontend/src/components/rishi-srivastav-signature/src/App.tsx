/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {HandwrittenSignature} from './components/HandwrittenSignature';

export default function App() {
  return (
    <main className="min-h-screen bg-white flex items-center justify-center px-6 py-12 sm:px-10">
      <HandwrittenSignature
        showCaption={true}
        caption="PERSONAL SIGNATURE"
        inkColor="#18181B"
        accentColor="#EA580C"
        showAccentStroke={true}
        loop={true}
        pauseBeforeRedrawMs={8500}
        className="w-full max-w-[360px] sm:max-w-[520px] lg:max-w-[680px]"
      />
    </main>
  );
}
