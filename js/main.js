async function main() {
  window.pb = new PocketBase(
    document.location.protocol + "//" + document.location.host,
  );
  if (!pb.authStore.isValid) {
    Alpine.store("state").page = PAGES.LOGIN;
    return;
  }
  Alpine.store("state").login_data.logged_in = true;
  fetchAllInventory();
}

const UNIT_TYPES = [
  "unité",
  "g",
  "approx",
  "tasse",
  "mL",
  "bouteille",
  "canne",
  "bocal",
];

const PAGES = {
  DASHBOARD: "Dashboard",
  INVENTORY: "Inventory",
  LOGIN: "Login",
  ADD: "Add",
};
const ADD_KIND = {
  PRODUCT: "Product",
  PACKAGING: "Packaging",
  INVENTORY: "Inventory",
  // USAGE: "Usage",
};
const info_add_kind = {
  Product: "A kind of product (e.g., coquillettes)",
  Packaging: "A kind of packaging (e.g., Barilla N°42 Coquillettes 1kg)",
  Inventory:
    "An inventory entry (e.g., X paquets de coquillettes de package Y)",
  // Usage: "A usage entry (e.g., 200g de tel item d'inventaire)",
};

var items = [];
var pb = [];

document.addEventListener("alpine:init", () => {
  Alpine.store("state", {
    page: PAGES.DASHBOARD,
    inventoryItems: items,
    error_message: null,
    success_message: null,
    search_string: null,
    barcode_scanner: {
      shown: false,
      last_code: null,
    },
    login_data: {
      email: "",
      password: "",
      logged_in: false,
    },
    adding_state: {
      kind: null, //This will be set to one of the values in ADD_KIND when the user initiates an add action
      values: {
        name: "",
        type: "",
        productid: "",
        quantity: "",
        unit: "",
        ean13: "",
        expiration: "",
        is_leftovers: false,
        opened_expiration: "",
        packageid: "",
      },
      changeKind(kind) {
        this.kind = kind;
        if (kind == ADD_KIND.INVENTORY) {
          this.values.quantity = 1;
          this.values.is_leftovers = false;
        }
      },
    },
    cached_data: {
      products: [],
      packages: [],
    },
    url_data: "",
    adding_getUnitFromProduct() {
      // Using the id in productid, find the product in cached_data.products and return its unit
      const product = this.cached_data.products.find(
        (p) => p.id === this.adding_state.values.productid,
      );
      this.adding_state.values.unit = product ? product.unit : "Unknown";
    },
    changePage(page) {
      this.search_string = null; // Clear search string when changing pages
      this.barcode_scanner.last_code = null; // Clear last scanned code when changing pages
      this.error_message = null; // Clear any existing error messages when changing pages
      this.success_message = null; // Clear any existing error messages when changing pages
      this.adding_state.kind = null; // Reset adding state when changing pages
      Object.keys(this.adding_state.values).forEach((key) => {
        console.log(
          `Resetting adding_state.values[${key}] to default based on its type`,
        );
        if (typeof this.adding_state.values[key] === "boolean") {
          console.log(`Resetting boolean adding_state.values[${key}] to false`);
          this.adding_state.values[key] = false;
        } else if (typeof this.adding_state.values[key] === "number") {
          console.log(`Resetting numeric adding_state.values[${key}] to null`);
          this.adding_state.values[key] = null;
        } else if (typeof this.adding_state.values[key] === "string") {
          console.log(
            `Resetting string adding_state.values[${key}] to empty string`,
          );
          this.adding_state.values[key] = "";
        }
      });

      if (!this.login_data.logged_in) {
        this.error_message = "You must be logged in to access this page.";
        this.page = PAGES.LOGIN;
        return;
      }
      if (page == PAGES.ADD) {
        fetchAllProducts();
        fetchAllPackages();
      }
      this.page = page;
    },
    login_from_form() {
      this.login(this.login_data.email, this.login_data.password);
    },
    login(username, password) {
      pb.collection("users")
        .authWithPassword(username, password)
        .then((result) => {
          console.log(result);
          main();
          this.page = PAGES.DASHBOARD;
          Swal.fire({
            title: "Successfully logged in!",
            toast: true,
            position: "top",
            timer: 2000,
            showConfirmButton: false,
            icon: "success",
            timerProgressBar: true,
          });
        })
        .catch((error) => {
          this.error_message = "Login failed: " + error.message;
          console.error("Login error:", error);
          return;
        });
    },
    logout() {
      Swal.fire({
        title: "Do you <i>really</i> wanna disconnect?",
        showCancelButton: true,
        confirmButtonText: "Yes",
        footer: "GAAAAAAAAAAARE",
      }).then((result) => {
        if (result.isConfirmed) {
          pb.authStore.clear();
          this.login_data.logged_in = false;
          this.page = PAGES.LOGIN;
          this.changePage(PAGES.LOGIN);
        }
      });
    },
    submit_add_form() {
      this.error_message = null; // Clear any existing error messages
      this.success_message = null; // Clear any existing error messages
      // Here you would handle the submission of the add form based on the current adding_state.kind
      if (!this.adding_state.kind) {
        this.error_message = "Please select a kind of item to add.";
        return;
      }
      if (this.adding_state.kind === ADD_KIND.PRODUCT) {
        //Check if there's a name
        if (!this.adding_state.values.name) {
          this.error_message = "Please provide a name for the item.";
          return;
        }
        // //Check if the food type is in the predefined list, same for unit type
        // if (!PRODUCT_TYPES.includes(this.adding_state.values.type)) {
        //   this.error_message =
        //     "Please select a valid product type from the predefined list.";
        //   return;
        // }
        if (!UNIT_TYPES.includes(this.adding_state.values.unit)) {
          this.error_message =
            "Please select a valid unit type from the predefined list.";
          return;
        }
        var record = pb.collection("products").create({
          name: this.adding_state.values.name,
          // type: this.adding_state.values.type,
          unit: this.adding_state.values.unit,
        });
        this.adding_state.values.name = "";
        record
          .then((record) => {
            this.success_message =
              "Product added successfully! The result is " + record.toString();
            fetchAllProducts(); //Get the updated list
          })
          .catch((error) => {
            this.error_message = "Failed to add product: " + error.message;
            console.error("Add product error:", error);
          });
        // this.success_message =
        //   "Product added successfully! The result is " + record + toString(); // Set a success message (you would replace this with actual logic to add the product)
        fetchAllProducts(); //Get the updated list
      } else if (this.adding_state.kind === ADD_KIND.PACKAGING) {
        //Check if there's a name
        if (!this.adding_state.values.name) {
          this.error_message = "Please provide a name for the item.";
          return;
        }
        //Check if the food type is in the predefined list, same for unit type
        if (this.adding_state.values.productid == "product") {
          this.error_message =
            "Please select a valid product type from the predefined list.";
          return;
        }
        if (!this.adding_state.values.name) {
          this.error_message = "Please provide a quantity for the item.";
          return;
        }
        var record = pb.collection("packages").create({
          name: this.adding_state.values.name,
          EAN13: this.adding_state.values.ean13,
          quantity: this.adding_state.values.quantity,
          product: this.adding_state.values.productid,
        });
        this.adding_state.values.name = "";
        record
          .then((record) => {
            this.success_message =
              "Package added successfully! The result is " + record.toString();
            fetchAllPackages(); //Get the updated list
          })
          .catch((error) => {
            this.error_message = "Failed to add package: " + error.message;
            console.error("Add package error:", error);
          });
        // this.success_message =
        //   "Package added successfully! The result is " + record + toString(); // Set a success message (you would replace this with actual logic to add the product)
        fetchAllProducts(); //Get the updated list
        fetchAllPackages(); //Get the updated list
      } else if (this.adding_state.kind === ADD_KIND.INVENTORY) {
        if (!this.adding_state.values.expiration) {
          this.error_message =
            "Please provide an expiration date for the item.";
          return;
        }
        if (
          !this.adding_state.values.packageid &&
          !this.adding_state.values.is_leftovers
        ) {
          //If only one item is present in the selection (obtainable from the packageSearch getter), then we can just put that one ID.
          if (this.packageSearch.length == 1) {
            this.adding_state.values.packageid = this.packageSearch[0].id;
          } else {
            this.error_message = "No item was selected";
            return;
          }
        }
        let expdate =
          Alpine.store("state").adding_state.values.expiration +
          " 02:00:00.000Z";
        var record;
        for (let i = 0; i < this.adding_state.values.quantity; i++) {
          console.log(
            `Creating inventory record with package ${this.adding_state.values.packageid}, expiration ${expdate}, leftovers ${this.adding_state.values.is_leftovers}`,
          );
          record = pb.collection("inventory").create({
            package: this.adding_state.values.packageid,
            expiration: expdate,
            leftovers: this.adding_state.values.is_leftovers,
          });
        }
        this.adding_state.values.name = "";
        // Set a success message (you would replace this with actual logic to add the product)
        record
          .then((record) => {
            this.success_message =
              "Inventory item added successfully! The result is " +
              record +
              toString();
          })
          .catch((error) => {
            this.error_message =
              "Failed to add inventory item: " + error.message;
            console.error("Add inventory error:", error);
          });
        fetchAllProducts(); //Get the updated list
        fetchAllPackages(); //Get the updated list
        fetchAllInventory(); //Get the updated list
      }
    },
    use_dialog(id, name, product_type, remaining, unit) {
      Swal.fire({
        title: `How much to use of ${product_type}?`,
        input: "text",
        inputPlaceholder: `Quantity remaining: ${remaining} ${unit}(s)`,
        footer: `Quantity remaining: ${remaining} ${unit}(s)`,
        inputAttributes: { autocapitalize: "off" },
        confirmButtonText: "Use",
        preConfirm: async (quantity_used) => {
          try {
            const isValid = quantity_used <= remaining;
            if (!isValid)
              return Swal.showValidationMessage(
                "Asking for more than the remaining quantity, please enter a valid amount.",
              );
            return quantity_used;
          } catch (error) {
            Swal.showValidationMessage(`
              Request failed: ${error}
            `);
          }
        },
      }).then((result) => {
        if (result.isConfirmed) {
          let actually_used_quantity = result.value;
          record = pb.collection("usage").create({
            relation: id,
            quantity: actually_used_quantity,
          });
          record.then((e) => {
            Swal.fire({
              title: "Successfully added the usage record",
              toast: true,
              position: "top",
              timer: 2000,
              showConfirmButton: false,
              icon: "success",
              timerProgressBar: true,
            });
            fetchAllInventory();
          });
        }
      });
    },
    get inventorySearch() {
      if (!this.search_string) {
        console.log("no search term or ean13");
        return this.inventoryItems;
      }
      return this.inventoryItems.filter(
        (item) =>
          item.name.toLowerCase().includes(this.search_string.toLowerCase()) ||
          item.type.toLowerCase().includes(this.search_string.toLowerCase()),
      );
    },
    get productSearch() {
      if (!this.search_string) {
        return this.cached_data.products;
      }
      return this.cached_data.products.filter((item) =>
        item.name.toLowerCase().includes(this.search_string.toLowerCase()),
      );
    },
    get packageSearch() {
      if (this.adding_state.values.ean13) {
        return this.cached_data.packages.filter(
          (item) => item.EAN13 == this.adding_state.values.ean13,
        );
      }
      if (!this.search_string) {
        return this.cached_data.packages;
      }
      return this.cached_data.packages.filter((item) =>
        item.name.toLowerCase().includes(this.search_string.toLowerCase()),
      );
    },
  });
  main();
  let anchor_split = document.location.hash.slice(1).split("-");
  let anchor = anchor_split[0];
  if (anchor_split.length > 1) {
    Alpine.store("state").url_data = anchor_split[1];
  }
  if (anchor != "") {
    console.log(anchor);
    if (Object.keys(PAGES).includes(anchor)) {
      console.log(`Changing page to ${anchor} based on URL hash`);
      Alpine.store("state").changePage(PAGES[anchor]);
    }
  }
});

function fetchAllProducts() {
  pb.collection("products")
    .getList(1, 2000)
    .then((res) => {
      Alpine.store("state").cached_data.products = res.items;
    });
}
function fetchAllPackages() {
  pb.collection("packages")
    .getList(1, 2000)
    .then((res) => {
      Alpine.store("state").cached_data.packages = res.items;
    });
}

function fetchAllInventory() {
  pb.collection("inventory_view")
    .getList(1, 2000)
    .then((result) => {
      items = result.items;
      Alpine.store("state").inventoryItems = items;
    });
}
