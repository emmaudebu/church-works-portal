/**
 * A row of buttons: an even two-column grid on phones, where an odd last
 * button fills its row, and a wrapping row from small screens up. Buttons
 * inside should centre their text, since they stretch to the column width.
 */
export const actionGrid =
    'grid grid-cols-2 gap-2 sm:flex sm:flex-wrap [&>*:last-child:nth-child(odd)]:col-span-2 [&>*]:px-3 sm:[&>*]:px-4';
