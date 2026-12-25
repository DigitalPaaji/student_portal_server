



import type { NextFunction, Request, Response } from "express";
import bcrypt  from "bcryptjs"
import { type IStudent, StudentModel } from "../../models/studentModel";
import { emailQueue } from "../../queues/emailQueue";
import Teacher from "../../models/teachermodel";



export const createStudents = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const {
      fullname,
      email,
      password,
      phone,
      subjects,
      studentId,
      coursefees,
      coursediscount,
      teacherAsign,
      studentStatus,
      dropoutremark,
      registration,
      installments,
      next_fees_collect_date
    } = req.body;

    const admin = req.admin;

  
    if (!admin?._id) {
      return res.status(401).json({ 
        success: false,
        message: "admin not authenticated",
      });
    }

    
    if (!fullname || !email || !password || !studentId) {
      return res.status(400).json({
        success: false,
        message: "Fullname, email, password and studentId are required",
      });
    }

   
    const existingStudent = await StudentModel.findOne({
      $or: [
        { email: email.toLowerCase() },
        { studentId },
      ],
    });

    if (existingStudent) {
      return res.status(409).json({
        success: false,
        message:
          existingStudent.email === email.toLowerCase()
            ? "Email already exists"
            : "Student ID already exists",
      });
    }


const teacher = await Teacher.findById(teacherAsign);

if(!teacher){
  return res.status(404).json({
    success:false,message:"Teacher Not Found"
  })
}



    const hashedPassword = await bcrypt.hash(password, 10);

 const  submitedfees= Number(registration?.amount ?? 0) + installments?.reduce((acc : Number, current:any) => acc + current.amount, 0)
const payload={
    fullname,
      email,
      password:hashedPassword,
      phone,
      subjects,
      studentId,
      coursefees,
      teacherAsign,
      coursediscount,
      studentStatus,
      dropoutremark,
      registration,
      installments,
      submitedfees,
      createBy: admin._id,
      createByModel: "superadmin" as const,
      next_fees_collect_date: next_fees_collect_date? next_fees_collect_date:null
}

   

 const student= await StudentModel.create(payload)

// teacher.students.push(student._id)
   await teacher.save()

 
    // await emailQueue.add("sendWelcomeEmail", {
    //   targetEmail: email.toLowerCase(),
    //   tempPassword: password,
    //   studentId
    // });

    return res.status(201).json({
      success: true,
      message: "Student created successfully",
    
    });



  } catch (error) {
    next(error);
  }
};


export const getStudents = async (req:Request,res:Response,next:NextFunction)=>{
  try {
const {access} = req.admin;

    if(!access.includes("getstudent")){
  return res.status(401).json({
    success:false,message:"you don`t have access"
  })
}

 const {
      page = "1",
      limit = "20",
      search = "",
      studentStatus = "",
      year="",
      month=""
    } = req.query;

    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (
      !Number.isInteger(pageNumber) ||
      pageNumber < 1 ||
      !Number.isInteger(limitNumber) ||
      limitNumber < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Page and limit must be positive integers.",
      });
    }
    const safeLimit = Math.min(limitNumber, 100);
    const skip = (pageNumber - 1) * safeLimit;
 const searchText =
      typeof search === "string" ? search.trim() : "";

    const status =
      typeof studentStatus === "string"
        ? studentStatus.trim().toLowerCase()
        : "";

      const allowedStatuses = ["active", "drop", "pass out"];
    
          if (status && status !== "all" && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student status.",
        allowedStatuses,
      });

    }

  const filter: Record<string, any> = {};


  
    if(year){
  const selectedYear = Number(year);
   filter["registration.date"] = {
    $gte: new Date(`${selectedYear}-01-01T00:00:00.000Z`),
    $lt: new Date(`${selectedYear + 1}-01-01T00:00:00.000Z`),
  };
    } 
if (month && typeof month === "string") {
      const [selectedYear, selectedMonth] = month.split("-").map(Number);

      if (
        !selectedYear ||
        !selectedMonth ||
        selectedMonth < 1 ||
        selectedMonth > 12
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid month format. Use YYYY-MM (e.g. 2026-02)",
        });
      }

      filter["registration.date"] = {
        $gte: new Date(Date.UTC(selectedYear, selectedMonth - 1, 1)),
        $lt: new Date(Date.UTC(selectedYear, selectedMonth, 1)),
      };
    }
    if (searchText) {
      const escapedSearch = searchText.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      const searchRegex = new RegExp(escapedSearch, "i");

      filter.$or = [
        { fullname: searchRegex },
        { email: searchRegex },
        { phone: searchRegex },
        { studentId: searchRegex },
      ];
    }

    // Filter by student status
    if (status && status !== "all") {
      filter.studentStatus = new RegExp(
        `^${status.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
        "i"
      );
    }


    // Students and count matching records simultaneously
  
    const [students, totalStudents] = await Promise.all([
      StudentModel.find(filter)
        .select(
          "email phone fullname coursefees submitedfees studentStatus profileImage studentId coursediscount followups nextFollowup "
        ).slice("followups", -1)
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(safeLimit)
        .lean(),

      StudentModel.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalStudents / safeLimit);

    return res.status(200).json({
      success: true,
      message: "Students fetched successfully.",

      students,

      pagination: {
        page: pageNumber,
        limit: safeLimit,
        totalStudents,
        totalPages,
        hasNextPage: pageNumber < totalPages,
        hasPrevPage: pageNumber > 1,
      },

      filters: {
        search: searchText,
        studentStatus: status || "all",
      },
    });
  } catch (error) {
    next(error)
  }
}

export const getStudentCount= async(req:Request,res:Response,next:NextFunction)=>{
try {
  const studentCount = await StudentModel.estimatedDocumentCount()
  return res.status(200).json({success:true,count:studentCount})

} catch (error) {
  next(error)
}
}

export const getStatus= async(req:Request,res:Response,next:NextFunction)=>{
  try {
const [AllStudents,ActiveStudents,DropStudents,PassOutStudent,ActivetotalFees,PassOutTotalFees,DropOutTotalFees ]= await Promise.all([
await StudentModel.countDocuments(),
await StudentModel.countDocuments({studentStatus:"active"}),
await StudentModel.countDocuments({studentStatus:"drop"}),
await StudentModel.countDocuments({studentStatus:"pass out"}), 
 await StudentModel.aggregate([ {
    $match: {
      studentStatus: "active",
    },
  },
   {
  
    $group: {
      
      _id: null,
      totalCourseFees: {
        $sum: "$coursefees",
      },
      
      totalSubmittedFees: {
        $sum: "$submitedfees",
      },

      totalDiscount: {
        $sum: "$coursediscount.amount",
      },
    },
  },
  {
    $project: {
      _id: 0,
      totalCourseFees: 1,
      totalSubmittedFees: 1,
      totalDiscount: 1,

      remainingFees: {
        $subtract: [
          { $subtract: ["$totalCourseFees", "$totalDiscount"] },
          "$totalSubmittedFees",
        ],
      },
    },
  },
]),
 await StudentModel.aggregate([ {
    $match: {
      studentStatus: "pass out",
    },
  },
   {
  
    $group: {
      
      _id: null,
      totalCourseFees: {
        $sum: "$coursefees",
      },
      
      totalSubmittedFees: {
        $sum: "$submitedfees",
      },

      totalDiscount: {
        $sum: "$coursediscount.amount",
      },
    },
  },
  {
    $project: {
      _id: 0,
      totalCourseFees: 1,
      totalSubmittedFees: 1,
      totalDiscount: 1,

      remainingFees: {
        $subtract: [
          { $subtract: ["$totalCourseFees", "$totalDiscount"] },
          "$totalSubmittedFees",
        ],
      },
    },
  },
]),
 await StudentModel.aggregate([ {
    $match: {
      studentStatus: "drop",
    },
  },
   {
  
    $group: {
      
      _id: null,
      totalCourseFees: {
        $sum: "$coursefees",
      },
      
      totalSubmittedFees: {
        $sum: "$submitedfees",
      },

      totalDiscount: {
        $sum: "$coursediscount.amount",
      },
    },
  },
  {
    $project: {
      _id: 0,
      totalCourseFees: 1,
      totalSubmittedFees: 1,
      totalDiscount: 1,

      remainingFees: {
        $subtract: [
          { $subtract: ["$totalCourseFees", "$totalDiscount"] },
          "$totalSubmittedFees",
        ],
      },
    },
  },
])
])
    

return res.status(200).json({success:true,studentStatus:{AllStudents,ActiveStudents,DropStudents,PassOutStudent,totalFees:ActivetotalFees[0],
PassOutTotalFees:PassOutTotalFees[0],
DropOutTotalFees:DropOutTotalFees[0],

}})


  } catch (error) {
    next(error)
  }
}



export const getSingleStudent= async( req: Request,res: Response,next:NextFunction)=>{
  try {
 const StudentId = req.params.id;

 const student = await StudentModel.findById(StudentId).select("-password");


 return res.status(200).json({success:true,student})
    

  } catch (error) {
    next(error)
  }
}

export const updateAdmin = async( req: Request,res: Response,next:NextFunction)=>{
try {

const studentModleID = req.params.id;
const {fullname,
      phone,
      subjects,
      studentId,
      coursefees,
      coursediscount,
      teacherAsign,
      studentStatus,
      dropoutremark,
      registration,
      installments,
      next_fees_collect_date
        }= req.body;

const student = await StudentModel.findById(studentModleID);

if(!student){ return res.status(400).json({success:false,message:"student not found"})}
 const  submitedfees= Number(registration?.amount ?? 0) + installments?.reduce((acc : Number, current:any) => acc + current.amount, 0)

    if(teacherAsign !==student.teacherAsign){
  if(student.teacherAsign){
    const OldTeacher = await Teacher.findById(student.teacherAsign);
   if(OldTeacher){

     OldTeacher.students= OldTeacher?.students.filter((itm)=>itm.toString()  !==  student._id.toString() )
     await OldTeacher.save()
   }
  
  const teacher = await Teacher.findById(teacherAsign);

   if(!teacher){
  return res.status(404).json({
    success:false,message:"Teacher Not Found"
  })
   }

  teacher.students.push(student._id)
   await teacher.save()


  }
}
                     
  student.fullname=fullname 
  student.subjects=subjects
  student.phone=phone
  student.studentId=studentId
  student.coursefees=coursefees
  student.installments=installments
  student.submitedfees=submitedfees
  student.registration=registration
  student.coursediscount=coursediscount
  student.teacherAsign=teacherAsign
  student.studentStatus=studentStatus
  student.dropoutremark=dropoutremark
  student.next_fees_collect_date=next_fees_collect_date ?next_fees_collect_date :null
 await student.save();




return res.status(200).json({success:true,message:"Student Updated"});

} catch (error) {
next(error)  
}
}


export const searchStudent = async(req: Request,res: Response,next:NextFunction)=>{
  try {
    const { search } = req.params;


  const filter  : any = {
      $or: [
        { fullname: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ],
    };


    const students = await StudentModel.find(filter)
      .select("fullname email")
      .lean();

    res.status(200).json({
      success: true,
      students,
    });
  } catch (error) {
    next(error)
  }
}



  export const AddFollowUp = async(req:Request,res: Response,next:NextFunction)=>{
  try {
 const {note,nextFollowup} = req.body
  const studentId = req.params.id;


  const student = await StudentModel.findById(studentId);

  if(!student){return res.status(404).json({success:false,message:"Student not Found"})}
  const time = new Date(Date.now())

  student.followups.push({note,time})
  student.nextFollowup=nextFollowup;

   await student.save() 

  return res.status(200).json({success:true,message:"Follow up Add" ,followups:student.followups})



  } catch (error) {
    next(error)
  }
}



export const DeleteFollowUp = async(req:Request,res: Response,next:NextFunction)=>{
  try {
    const StudentId = req.params.id;
    const {followUpId} = req.body;

    const student = await StudentModel.findById(StudentId);
    if(!student){return res.status(404).json({success:false,message:"Student not Found"})}
    student.followups = student?.followups?.filter((itm:any)=>itm._id.toString() !==followUpId.toString() );
     
    await student.save();
   
    return res.status(200).json({success:true,followups:student.followups})

    

  } catch (error) {
    next(error)
  }
}




export const upcomingFollowUp = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { date } = req.query;

    let startDate: Date;
    let endDate: Date;

    if (date) {
      const selectedDate = new Date(`${date}T00:00:00.000+05:30`);

      if (isNaN(selectedDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid date format. Use YYYY-MM-DD",
        });
      }

      startDate = selectedDate;
    } else {
      // Default: Today
      const now = new Date();

      startDate = new Date(now);
      startDate.setHours(0, 0, 0, 0);
    }

    endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 1);

    const upcomingLeads = await StudentModel.find({
      nextFollowup: {
        $gte: startDate,
        $lt: endDate,
      },
    })
      .select("fullname phone nextFollowup email studentStatus studentId")
      .populate("subjects", "name")
      .populate("teacherAsign", "fullname")
      .sort({ nextFollowup: 1 });

    return res.status(200).json({
      success: true,
      date: date || new Date().toISOString().split("T")[0],
      total: upcomingLeads.length,
      data: upcomingLeads,
    });
  } catch (error) {
    next(error);
  }
};



export const getStudentFee = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const {
      startDate,
      endDate,
      collected,
      mode,
    } = req.query;

    const now = new Date();

    // Selected month: YYYY-MM
      let startOfDay: Date;
    let endOfDay: Date;

    if (!startDate && !endDate) {
      startOfDay = new Date(Date.UTC(
        now.getFullYear(),
        now.getMonth(),
        now.getDate()
      ));

      endOfDay = new Date(startOfDay);
      endOfDay.setUTCDate(endOfDay.getUTCDate() + 1);
    } else {
      if (
        typeof startDate !== "string" ||
        typeof endDate !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(startDate) ||
        !/^\d{4}-\d{2}-\d{2}$/.test(endDate)
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide valid startDate and endDate (YYYY-MM-DD)",
        });
      }
  const parseDate = (value: string) => {
        const [year, month, day] = value.split("-").map(Number);
        const date = new Date(Date.UTC(year, month - 1, day));

        if (
          date.getUTCFullYear() !== year ||
          date.getUTCMonth() !== month - 1 ||
          date.getUTCDate() !== day
        ) {
          return null;
        }

        return date;
      };

      startOfDay = parseDate(startDate)!;
      const selectedEndDate = parseDate(endDate);

      if (!startOfDay || !selectedEndDate) {
        return res.status(400).json({
          success: false,
          message: "Invalid calendar date",
        });
      }

      if (startOfDay > selectedEndDate) {
        return res.status(400).json({
          success: false,
          message: "startDate cannot be greater than endDate",
        });
      }

      // Exclusive upper boundary
      endOfDay = new Date(selectedEndDate);
      endOfDay.setUTCDate(endOfDay.getUTCDate() + 1);
    }

    const filter: Record<string, any> = {};

    // This month's fee due
    if (collected === "due") {
       filter.next_fees_collect_date = {
         $gte: startOfDay,
        $lt: endOfDay,
      };
    }

    // This month's collection
    else if (collected === "collection") {
      const paymentConditions: any[] = [
        {
         "registration.date": {
           $gte: startOfDay,
                $lt: endOfDay,
          },
        },
        {
          installments: {
            $elemMatch: {
              date: {
                  $gte: startOfDay,
                $lt: endOfDay,
              },
              ...(mode ? { mode } : {}),
            },
          },
        },
      ];

      if (mode) {
        paymentConditions[0]["registration.mode"] = mode;
      }

      filter.$or = paymentConditions;
    }

    // No collection/due filter: optionally filter by payment mode
    else if (mode) {
      filter.$or = [
        { "registration.mode": mode },
        { "installments.mode": mode },
      ];
    }

    const getStudent = await StudentModel.find(filter)
      .select(
        "email phone fullname registration installments next_fees_collect_date coursefees submitedfees studentStatus profileImage studentId coursediscount followups nextFollowup"
      )
      .sort({ createdAt: -1, _id: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      student: getStudent,
    });

  } catch (error) {
    next(error);
  }
};



