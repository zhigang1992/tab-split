# Issues

## Next up: uneven splits

Right now every expense is split equally. That doesn't work when one person had the steak and another had a salad, or when a couple counts as two.

When adding an expense, let the user pick how to split it:

- **Equally**: what we have today, and still the default.
- **By shares**: each person gets a whole number of shares, e.g. Ana 2, Ben 1, Cho 1.
- **Exact amounts**: type in what each person owes.

Done when:

- All three modes work in the form, and balances and "Settle up" are right for each.
- With exact amounts, the form shows how much is left to assign and can't be submitted until it adds up to the total.
- The expense list shows how an expense was split.
- Tabs saved before this change still load.
- The new logic has tests.

## Later

- Edit an existing expense
- More than one tab
- Currencies other than dollars
