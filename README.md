# Stoks - A food inventory web app

Stoks is an easy-to-deploy, multi-user web application meant to help with organising and maintaining an up-to-date inventory of food items in one's home. Importantly, it is **very much** in early development and is lacking somewhat important features and has not been made with security in mind. However, the features that are there do indeed work quite well! I am currently using it at home and I'm very regularly working on adding new features; contributions and propositions are also welcome. I know the code looks like shit, but eh, take it or improve it ;)

Stoks' front-end is made with [Alpine.js](https://alpinejs.dev/), [Pocketbase's JS SDK](https://github.com/pocketbase/js-sdk) and [Semantic UI](https://github.com/Semantic-Org/Semantic-UI-CSS) for the styling. Its back-end is solely composed of Pocketbase, as it handles database operations with a REST API and is able to serve the static files that make up the front-end. Stoks also uses the [barcode-detector](https://github.com/Sec-ant/barcode-detector) polyfill to offer Barcode usage on browser that wouldn't otherwise support it.

## Terminology

Soon to be nicer...

Products are types of products (*e.g.*, a specific type of pasta, tomato sauce, a condiment, *etc.*) and the unit you wanna measure them in. Packagings are the actual thing you buy at the store, identified for example by their bar-code and the amount of the product they contain when bought. Inventory items are "instances" of those packagings. For example, if you buy two 1kg boxes of macaroni pasta, you have 2 inventory items linked to a 1000g packaging of the Macaroni product that is measured in grams.

Usages can be negative numbers if you need to adjust stocks for a given inventory item.

## Installation / deployment

Soon to be nicer as well.

The gist of it is to install pocketbase, configure a super-user and create a regular user. Then use the "Import Collections" feature with the `pb_schema.json` file to create the database tables. The whole repository can then be placed next to the pocketbase executable in a `pb_public` directory.

## Features / Roadmap

- [x] Creation of products and packagings
- [x] Creation of inventory items, with their expiration date
- [x] Usage of barcodes (*e.g.*, EAN13, EAN8) to identify packagings using the BarcodeDetector JS API
  - Unfortunately only available on Google Chrome on Android (and derivatives) [at the moment](https://developer.mozilla.org/en-US/docs/Web/API/BarcodeDetector#browser_compatibility).
- [x] Quick-search through the inventory, products and packagings
- [x] Logging usage of items
- [ ] Writing an alright README
- [ ] Handling left-overs with temporary left-over specific packagings
- [ ] Barcodes for all!
- [ ] Using a webapp manifest for more phone screen real-estate
- [ ] Push notifications and/or webhooks for products about to expire
- [ ] A dashboard that does not display bogus values
- [ ] Being able to edit products and packagings without touching Pocketbase
- [ ] Being able to add units without editing the source code
- [ ] Investigate the security aspects of Pocketbase
- [ ] A docker image
- [ ] Use some kind of more modern organisation system than a big HTML file
  - Would still like to avoid big frameworks like React; I like my logic to be close to what I'd do in vanilla JS with event listeners and DOM manipulation
- [ ] Multi-tenant architecture : having multiple homes on the same instance to make this software accessible to non-tech people
  - [ ] User administration panel to create homes, invitations and the like
  - [ ] Linking every product/package/inventory/usage DB records to homes

## Licences

Stoks' source code is released under GPL 3. Stoks' dependencies are included in the repository and are distributed under the following licences:

- PocketBase JavaScript SDK : MIT licence
- Semantic UI : MIT licence
  - The icons.wolf2 file is part of the Semantic UI files. I believe it should also be under the same terms as Semantic UI.

As such, copies of the aforementioned licence(s) have been included in this repository.

## Screenshots

DISCLAIMER : I am not affiliated with any of the brands and/or products that are named on the following screenshots; moreover, their presence on these screenshots do not represent an endorsement of any kind.

<img alt="A screenshot showcasing the addition of an item to the inventory using a partial packaging name" src="https://i.imgur.com/WNnOhhR.png" width="300px">

<img alt="A screenshot showcasing the addition of an item to the inventory using a partial packaging name, specifically the packaging selection menu post-search" src="https://i.imgur.com/orQjKpd.png" width="300px">

<img alt="A screenshot showcasing the current inventory view" src="https://i.imgur.com/j0YQL94.png" width="300px">

<img alt="A screenshot showcasing the logging of an inventory item having been used" src="https://i.imgur.com/choPrnz.png" width="300px">
