import { asyncHandler, ApiError, ApiResponse, uploadOnCloudinary, deleteFromCloudinary } from "../utils/index.js";
import { Unit } from "../models/Unit.models.js";
import { Subject } from "../models/Subject.models.js";

//api -->POST--> /api/v1/units/:subjectId
const createUnit = asyncHandler(async (req, res) => {
    const { subjectId } = req.params;
    const { title, unitNumber } = req.body;
    const pdf = req.files;
    let uploadedpdfs = [];
    let createdUnit = null;

    if (!title) {
        throw new ApiError(400, "Unit title is required");
    }

    try {
        const subject = await Subject.findById(subjectId);
        if (!subject) {
            throw new ApiError(404, "Subject does not exist");
        }

        if (pdf && Array.isArray(pdf) && pdf.length > 0) {
            for (const item of pdf) {
                const result = await uploadOnCloudinary(item.buffer);
                uploadedpdfs.push({
                    pdfUrl: result.secure_url,
                    public_id: result.public_id,   // keep for cleanup
                    fileName: item.originalname,
                });
            }
        }

        createdUnit = await Unit.create({
            subject: subjectId,
            pdfs: uploadedpdfs,
            title,
            unitNumber,
        });

        return res
            .status(201)
            .json(new ApiResponse(201, createdUnit, "Unit created successfully"));

    } catch (error) {

        // 1. Delete every PDF already uploaded to Cloudinary
        if (uploadedpdfs.length > 0) {
            for (const item of uploadedpdfs) {
                await deleteFromCloudinary(item.public_id);
            }
        }

        // 2. Delete the Unit document if it was saved to DB
        if (createdUnit?._id) {
            await Unit.findByIdAndDelete(createdUnit._id);
        }

        throw new ApiError(
            error.statusCode || 500,
            error.message || "Something went wrong while creating the unit"
        );
    }
});

// get all the subjects /api./v1/units/subjectId:
const getunits=asyncHandler(async(req,res)=>{
    const {subjectId}=req.params;
   
  
    const subject=await  Subject.findById(subjectId);
    if(!subject){
        throw new ApiError(404,"Subject does not exist");
    }
    const units = await Unit.find({ subject: subjectId });
    return res.status(200).json(new ApiResponse(200, units, "Units fetched successfully"));

})




// DELETE --> /api/v1/units/:unitId
const deleteUnit = asyncHandler(async (req, res) => {
    const { unitId } = req.params;

    const unit = await Unit.findById(unitId);
    if (!unit) {
        throw new ApiError(404, "Unit does not exist");
    }

    // Delete all PDFs from Cloudinary before removing the document
    if (unit.pdfs.length > 0) {
        for (const pdf of unit.pdfs) {
            if (pdf.public_id) {
                await deleteFromCloudinary(pdf.public_id);
            }
        }
    }

    await Unit.findByIdAndDelete(unitId);

    return res
        .status(200)
        .json(new ApiResponse(200, {}, "Unit deleted successfully"));
});

// PATCH --> /api/v1/units/:unitId
const updateUnit = asyncHandler(async (req, res) => {
    const { unitId } = req.params;
    const { title, unitNumber } = req.body;
    const files = req.files;        // may or may not be present
    let newlyUploadedPdfs = [];

    try {
        const unit = await Unit.findById(unitId);
        if (!unit) {
            throw new ApiError(404, "Unit does not exist");
        }

        // Update text fields only if provided
        if (title)      unit.title      = title;
        if (unitNumber) unit.unitNumber = unitNumber;

        // Upload new PDFs if multer gave us files
        if (files && files.length > 0) {
            for (const file of files) {
                const result = await uploadOnCloudinary(file.buffer);
                newlyUploadedPdfs.push({
                    pdfUrl:    result.secure_url,
                    public_id: result.public_id,
                    fileName:  file.originalname,
                });
            }
            // Append new pdfs to existing ones
            unit.pdfs.push(...newlyUploadedPdfs);
        }

        await unit.save({ validateBeforeSave: false });

        return res
            .status(200)
            .json(new ApiResponse(200, unit, "Unit updated successfully"));

    } catch (error) {

        // Rollback: delete any PDFs already uploaded to Cloudinary
        if (newlyUploadedPdfs.length > 0) {
            for (const pdf of newlyUploadedPdfs) {
                await deleteFromCloudinary(pdf.public_id);
            }
        }

        throw new ApiError(
            error.statusCode || 500,
            error.message || "Something went wrong while updating the unit"
        );
    }
});

export { createUnit, getunits, deleteUnit, updateUnit };
