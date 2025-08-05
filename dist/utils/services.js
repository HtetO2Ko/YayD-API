"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkIfExists = void 0;
const ErrorHandler_1 = __importDefault(require("./ErrorHandler"));
const checkIfExists = async (Model, id, errorMessage, populateOptions) => {
    const record = await Model.findById(id).populate(populateOptions);
    if (!record) {
        throw new ErrorHandler_1.default(errorMessage, 404);
    }
    return record;
};
exports.checkIfExists = checkIfExists;
//# sourceMappingURL=services.js.map